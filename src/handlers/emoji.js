import { readFileSync, writeFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const EMOJI_PATH = join(__dirname, '../../data/emoji.json');

let mongoCollection = null;

/** Call this from index.js after mongo is ready so we can store app emoji IDs */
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
 * Fetch an emoji image by ID, upload it as an Application Emoji,
 * save the new ID under `name` in local JSON + Mongo.
 *
 * Usage: ,setemoji <name> <emojiId>
 * Example: ,setemoji quest 1583837560789147679
 */
export async function uploadAndSaveEmoji(client, name, sourceEmojiId) {
    if (!name || !sourceEmojiId) {
        throw new Error('Both name and emoji ID are required.');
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

    // 2. Fallback to CDN (works even if bot never saw the emoji)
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

    const safeName = name.replace(/[^a-zA-Z0-9_]/g, '_').slice(0, 32);

    let created;
    try {
        created = await client.application.emojis.create({
            attachment: buffer,
            name: safeName,
        });
    } catch (err) {
        // Name collision → try to reuse existing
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
    };
}

/** Load emoji IDs from Mongo into the local JSON cache (call on ready) */
export async function hydrateEmojisFromMongo() {
    if (!mongoCollection) return;
    const doc = await mongoCollection.findOne({ _id: 'emojis' });
    if (!doc?.map) return;
    const current = getAllEmojis();
    const merged = { ...current, ...doc.map };
    writeFileSync(EMOJI_PATH, JSON.stringify(merged, null, 2));
}
