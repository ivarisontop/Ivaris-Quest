let collection;

export function configureGuildSettingsStore(mongoCollection) {
    collection = mongoCollection;
}

function getCollection() {
    if (!collection) throw new Error('MongoDB guild-settings storage has not been initialized.');
    return collection;
}

export async function getPremiumConfig(guildId) {
    const guildConfig = await getCollection().findOne(
        { _id: guildId },
        { projection: { premium: 1 } },
    );
    const premium = guildConfig?.premium;
    return {
        enabled: Boolean(premium?.enabled),
        roleId: premium?.roleId ?? null,
        statusText: premium?.statusText ?? process.env.PREMIUM_STATUS_TEXT ?? null,
        // Manual premium users: { [userId]: { expiresAt: Date|null (null = lifetime) } }
        manualUsers: premium?.manualUsers ?? {},
    };
}

export async function updatePremiumConfig(guildId, changes) {
    const updates = {};
    if ('enabled' in changes) updates['premium.enabled'] = Boolean(changes.enabled);
    if ('roleId' in changes) updates['premium.roleId'] = changes.roleId ?? null;
    if ('statusText' in changes) updates['premium.statusText'] = changes.statusText ?? null;
    if ('manualUsers' in changes) updates['premium.manualUsers'] = changes.manualUsers ?? {};
    if (Object.keys(updates).length === 0) return getPremiumConfig(guildId);

    await getCollection().updateOne(
        { _id: guildId },
        {
            $set: { ...updates, updatedAt: new Date() },
            $setOnInsert: { createdAt: new Date() },
        },
        { upsert: true },
    );
    return getPremiumConfig(guildId);
}

/**
 * Grant or update manual premium for a user.
 * days = null or 'lifetime' → lifetime, otherwise number of days.
 */
export async function giveManualPremium(guildId, userId, days = null) {
    const config = await getPremiumConfig(guildId);
    const manualUsers = { ...(config.manualUsers || {}) };
    let expiresAt = null;
    if (days !== null && days !== 'lifetime' && Number(days) > 0) {
        expiresAt = new Date(Date.now() + Number(days) * 24 * 60 * 60 * 1000);
    }
    manualUsers[userId] = { expiresAt };
    await updatePremiumConfig(guildId, { manualUsers });
    return manualUsers[userId];
}

export async function removeManualPremium(guildId, userId) {
    const config = await getPremiumConfig(guildId);
    const manualUsers = { ...(config.manualUsers || {}) };
    delete manualUsers[userId];
    await updatePremiumConfig(guildId, { manualUsers });
    return true;
}

/**
 * Check whether a user currently has manual premium (not expired).
 */
export async function hasManualPremium(guildId, userId) {
    const config = await getPremiumConfig(guildId);
    const entry = config.manualUsers?.[userId];
    if (!entry) return false;
    if (entry.expiresAt == null) return true; // lifetime
    return new Date(entry.expiresAt) > new Date();
}

export async function getAdminRoleId(guildId) {
    const guildConfig = guildId
        ? await getCollection().findOne({ _id: guildId }, { projection: { adminRoleId: 1 } })
        : null;
    return guildConfig?.adminRoleId ?? process.env.ADMIN_ROLE_ID?.trim() ?? null;
}

export async function updateAdminRole(guildId, roleId) {
    const value = roleId || null;
    await getCollection().updateOne(
        { _id: guildId },
        {
            $set: { adminRoleId: value, updatedAt: new Date() },
            $setOnInsert: { createdAt: new Date() },
        },
        { upsert: true },
    );
    return value;
}
