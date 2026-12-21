import { readFileSync, writeFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const EMOJI_PATH = join(__dirname, '../../data/emoji.json');

let mongoCollection = null;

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

/**
 * Extract a pure emoji ID from many possible formats:
 *  - 1583837560789147679
 *  - <:name:1583837560789147679>
 *  - <a:name:1583837560789147679>
 *  - name:1583837560789147679
 *  - just the snowflake in a longer string
 */
export function extractEmojiId(input) {
    if (!input) return null;
    const str = String(input).trim();

    // Full custom emoji mention
    const mention = str.match(/<a?:[\w~]+:(\d{15,22})>/);
    if (mention) return mention[1];

    // name:id style
    const nameId = str.match(/[\w~]+:(\d{15,22})/);
    if (nameId) return nameId[1];

    // Pure digits
    const pure = str.match(/^(\d{15,22})$/);
    if (pure) return pure[1];

    // Any long number sequence
    const any = str.match(/(\d{15,22})/);
    return any ? any[1] : null;
}

/**
 * Fetch emoji image by ID → upload as Application Emoji → save under `name`.
 */
export async function uploadAndSaveEmoji(client, name, sourceInput) {
    if (!name) throw new Error('Name is required.');

    const sourceEmojiId = extractEmojiId(sourceInput);
    if (!sourceEmojiId) {
        throw new Error('Could not find a valid emoji ID. Paste the emoji, its ID, or <:name:id>.');
    }

    // 1. Try resolve from any guild the bot is in
    let imageUrl = null;
    let isAnimated = false;

    for (const guild of client.guilds.cache.values()) {
        const emoji = guild.emojis.cache.get(sourceEmojiId);
        if (emoji) {
            imageUrl = emoji.imageURL({ extension: emoji.animated ? 'gif' : 'png', size: 128 });
            isAnimated = emoji.animated;
            break;
        }
    }

    // 2. Fallback to CDN
    if (!imageUrl) {
        imageUrl = `https://cdn.discordapp.com/emojis/${sourceEmojiId}.gif?size=128&quality=lossless`;
        isAnimated = true;
    }

    // Download
    let buffer;
    try {
        let res = await fetch(imageUrl);
        if (!res.ok || !(res.headers.get('content-type') || '').startsWith('image/')) {
            imageUrl = `https://cdn.discordapp.com/emojis/${sourceEmojiId}.png?size=128`;
            isAnimated = false;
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
        // Name collision → reuse existing
        const existing = client.application.emojis.cache.find(e => e.name === safeName);
        if (existing) {
            created = existing;
        } else {
            throw err;
        }
    }

    const savedValue = created.animated
        ? `<a:${created.name}:${created.id}>`
        : `<:${created.name}:${created.id}>`;

    // Local JSON
    setEmoji(name, savedValue);
    setEmoji(`${name}_id`, created.id);

    // Mongo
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
