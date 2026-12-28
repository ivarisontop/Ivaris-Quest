import { readFileSync, writeFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const EMOJI_PATH = join(__dirname, '../../data/emoji.json');

let mongoCollection = null;

/**
 * Source emoji IDs that appear in the panel / started embeds.
 * On startup the bot fetches each one, uploads as Application Emoji,
 * and stores the NEW application emoji ID in mongo + local JSON.
 */
export const SOURCE_EMOJIS = {
    // From panel / started embeds (source IDs → uploaded as application emojis)
    quest: '1583837560789147679',
    arrow: '1560523588539256984',       // ARROW_2
    arrow2: '1584104637974450177',      // ARROW_2 (second)
    arrowwhite: '1574671861025869996',  // Arrowwhite_2
    arrowwhite2: '1584104632387379322', // Arrowwhite_2 (second)
    blue: '1584105736009682984',        // blue_emoji
};

export function configureEmojiStore(collection) {
    mongoCollection = collection;
}

export function getEmoji(name) {
    try {
        const data = JSON.parse(readFileSync(EMOJI_PATH, 'utf8'));
        return data[name] ?? '';
    } catch {
        return '';
    }
}

export function getAllEmojis() {
    try {
        return JSON.parse(readFileSync(EMOJI_PATH, 'utf8'));
    } catch {
        return {};
    }
}

export function setEmoji(name, emoji) {
    try {
        const data = JSON.parse(readFileSync(EMOJI_PATH, 'utf8'));
        data[name] = emoji;
        writeFileSync(EMOJI_PATH, JSON.stringify(data, null, 2));
        return true;
    } catch {
        return false;
    }
}

export function extractEmojiId(input) {
    if (!input) return null;
    const str = String(input).trim();
    const mention = str.match(/<a?:[\w~]+:(\d{15,22})>/);
    if (mention) return mention[1];
    const nameId = str.match(/[\w~]+:(\d{15,22})/);
    if (nameId) return nameId[1];
    const pure = str.match(/^(\d{15,22})$/);
    if (pure) return pure[1];
    const any = str.match(/(\d{15,22})/);
    return any ? any[1] : null;
}

export async function uploadAndSaveEmoji(client, name, sourceInput) {
    if (!name) throw new Error('Name is required.');
    const sourceEmojiId = extractEmojiId(sourceInput);
    if (!sourceEmojiId) {
        throw new Error('Could not find a valid emoji ID. Paste the emoji, its ID, or <:name:id>.');
    }

    let imageUrl = null;
    for (const guild of client.guilds.cache.values()) {
        const emoji = guild.emojis.cache.get(sourceEmojiId);
        if (emoji) {
            imageUrl = emoji.imageURL({ extension: emoji.animated ? 'gif' : 'png', size: 128 });
            break;
        }
    }
    if (!imageUrl) {
        imageUrl = `https://cdn.discordapp.com/emojis/${sourceEmojiId}.gif?size=128&quality=lossless`;
    }

    let buffer;
    try {
        let res = await fetch(imageUrl);
        if (!res.ok || !(res.headers.get('content-type') || '').startsWith('image/')) {
            imageUrl = `https://cdn.discordapp.com/emojis/${sourceEmojiId}.png?size=128`;
            res = await fetch(imageUrl);
        }
        if (!res.ok) throw new Error(`Failed to download emoji (${res.status})`);
        buffer = Buffer.from(await res.arrayBuffer());
    } catch (err) {
        throw new Error(`Could not download emoji image: ${err.message}`);
    }

    if (!client.application) {
        throw new Error('Application is not ready yet. Try again in a few seconds.');
    }
    await client.application.fetch();

    const safeName = String(name).replace(/[^a-zA-Z0-9_]/g, '_').slice(0, 32);

    let created;
    try {
        created = await client.application.emojis.create({
            attachment: buffer,
            name: safeName,
        });
    } catch (err) {
        const existing = client.application.emojis.cache.find(e => e.name === safeName);
        if (existing) created = existing;
        else throw err;
    }

    const savedValue = created.animated
        ? `<a:${created.name}:${created.id}>`
        : `<:${created.name}:${created.id}>`;

    setEmoji(name, savedValue);
    setEmoji(`${name}_id`, created.id);

    if (mongoCollection) {
        await mongoCollection.updateOne(
            { _id: 'emojis' },
            {
                $set: {
                    [`map.${name}`]: savedValue,
                    [`map.${name}_id`]: created.id,
                    updatedAt: new Date(),
                },
                $setOnInsert: { createdAt: new Date() },
            },
            { upsert: true },
        );
    }

    return {
        id: created.id,
        name: created.name,
        animated: created.animated,
        markdown: savedValue,
        sourceId: sourceEmojiId,
    };
}

export async function hydrateEmojisFromMongo() {
    if (!mongoCollection) return;
    const doc = await mongoCollection.findOne({ _id: 'emojis' });
    if (!doc?.map) return;
    const current = getAllEmojis();
    const merged = { ...current, ...doc.map };
    writeFileSync(EMOJI_PATH, JSON.stringify(merged, null, 2));
}

/**
 * On ready: for every SOURCE_EMOJIS entry that is not yet saved,
 * fetch + upload as application emoji and store the new ID.
 */
export async function bootstrapSourceEmojis(client) {
    await hydrateEmojisFromMongo();
    const existing = getAllEmojis();
    const results = [];
    for (const [name, sourceId] of Object.entries(SOURCE_EMOJIS)) {
        if (existing[`${name}_id`]) {
            results.push({ name, skipped: true, id: existing[`${name}_id`] });
            continue;
        }
        try {
            const result = await uploadAndSaveEmoji(client, name, sourceId);
            results.push({ name, uploaded: true, id: result.id });
            console.log(`[Emoji] Uploaded ${name} → ${result.id}`);
        } catch (err) {
            console.warn(`[Emoji] Failed to upload ${name}: ${err.message}`);
            results.push({ name, error: err.message });
        }
    }
    return results;
}
