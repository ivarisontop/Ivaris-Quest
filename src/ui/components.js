import {
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle,
    ContainerBuilder,
    MessageFlags,
    SeparatorBuilder,
    SeparatorSpacingSize,
    TextDisplayBuilder,
} from 'discord.js';

export const COMPONENTS_V2_FLAGS = MessageFlags.IsComponentsV2;

export function componentsV2Flags(ephemeral = false) {
    return MessageFlags.IsComponentsV2 | (ephemeral ? MessageFlags.Ephemeral : 0);
}

export function buildCard(content, {
    title = 'Inferix Quest Bot',
    emoji = '✨',
    color = 0x5865F2,
    ephemeral = false,
} = {}) {
    const container = new ContainerBuilder().setAccentColor(color);
    const heading = emoji ? `${emoji} **${title}**` : `**${title}**`;

    container.addTextDisplayComponents(new TextDisplayBuilder().setContent(heading));
    container.addSeparatorComponents(
        new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true),
    );
    container.addTextDisplayComponents(new TextDisplayBuilder().setContent(String(content)));

    return {
        components: [container],
        flags: componentsV2Flags(ephemeral),
    };
}

export function buildLinkCard({ ephemeral = false } = {}) {
    const button = new ButtonBuilder()
        .setCustomId('link_prompt')
        .setLabel('Click Here to Link Your Account')
        .setStyle(ButtonStyle.Primary)
        .setEmoji('🔗');

    const container = new ContainerBuilder().setAccentColor(0x5865F2);
    container.addTextDisplayComponents(
        new TextDisplayBuilder().setContent(
            '# 🔗 Link Your Discord Account\n' +
            'Follow the steps below to link your Discord account to the bot:',
        ),
    );
    container.addSeparatorComponents(
        new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true),
    );
    container.addTextDisplayComponents(
        new TextDisplayBuilder().setContent(
            '## 🧷 Step 1: Get Your Token\n' +
            '1. Open Discord in your browser\n' +
            '2. Press `Ctrl+Shift+I` (Windows) or `Cmd+Option+I` (Mac)\n' +
            '3. Go to **Application → Storage → Local Storage → https://discord.com/**\n' +
            '4. Find the `token` key and copy its value\n\n' +
            '## 🧷 Step 2–5\n' +
            'Click the button below → paste token → use `/questall` or `,questall` → enjoy!\n\n' +
            '*Your token is encrypted and stored securely.*',
        ),
    );
    container.addActionRowComponents(
        new ActionRowBuilder().addComponents(button),
    );

    return {
        components: [container],
        flags: componentsV2Flags(ephemeral),
    };
}

/** Helper – create a button with optional custom emoji id or unicode */
function makeButton(customId, label, style = ButtonStyle.Secondary, emoji = null) {
    const btn = new ButtonBuilder()
        .setCustomId(customId)
        .setLabel(label)
        .setStyle(style);
    if (emoji) {
        if (typeof emoji === 'string' && /^\d{15,22}$/.test(emoji)) {
            btn.setEmoji({ id: emoji });
        } else if (typeof emoji === 'object' && emoji.id) {
            btn.setEmoji(emoji);
        } else if (typeof emoji === 'string') {
            btn.setEmoji(emoji);
        }
    }
    return btn;
}

/**
 * Auto Quest Panel – lean version so total components stay under Discord's 40 limit.
 * Sections are combined into fewer TextDisplays.
 */
export function buildAutoQuestPanel({
    totalQuestsDone = '0',
    statusText = '<Status Text>',
    emojis = {},
    ephemeral = false,
} = {}) {
    const container = new ContainerBuilder().setAccentColor(0x00B0F4);

    // 1. Header + intro (1 TextDisplay)
    container.addTextDisplayComponents(
        new TextDisplayBuilder().setContent(
            '## <a:quest:1583837560789147679> Auto Quest Panel <a:quest:1583837560789147679>\n\n' +
            '**<a:ARROW_2:1560523588539256984> Link Your Token & Start Quests**\n' +
            '<a:ARROW_2:1584104637974450177> All quests will be completed automatically.\n' +
            `<a:ARROW_2:1560523588539256984> Total Quests Done <a:Arrowwhite_2:1574671861025869996> **${totalQuestsDone}**`,
        ),
    );

    // 2. Separator
    container.addSeparatorComponents(
        new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true),
    );

    // 3. Premium + AutoQuest + Claimer info (1 TextDisplay)
    container.addTextDisplayComponents(
        new TextDisplayBuilder().setContent(
            '**Premium Access**\n' +
            `__**Status Premium**__ — Add \`${statusText}\` (must be Online/DND)\n` +
            '__**Booster Premium**__ — Boost the server once to unlock Premium\n\n' +
            '**AutoQuest**\n' +
            '__**Quest**__ — Completes a specific / random quest automatically\n' +
            '__**Quest All**__ — Completes all available quests **[Premium]**\n\n' +
            '**Quest Claimer**\n' +
            '1 Auto Quest Credit = 1 Claim\n' +
            'Sequence: Highest Orbs ➜ Lower Orbs ➜ Any Other',
        ),
    );

    // 4. Quest buttons
    container.addActionRowComponents(
        new ActionRowBuilder().addComponents(
            makeButton('panel_quest', 'Quest', ButtonStyle.Secondary, emojis.quest || '⚔️'),
            makeButton('panel_quest_all', 'Quest All', ButtonStyle.Secondary, emojis.questall || '🔥'),
        ),
    );

    // 5. Claim buttons
    container.addActionRowComponents(
        new ActionRowBuilder().addComponents(
            makeButton('panel_claim_quest', 'Claim Quest', ButtonStyle.Secondary, emojis.claim || '✅'),
            makeButton('panel_claim_all', 'Claim All', ButtonStyle.Secondary, emojis.claimall || '💰'),
            makeButton('panel_credit_check', 'Credit Check', ButtonStyle.Secondary, emojis.credit || '💳'),
        ),
    );

    // 6. Separator
    container.addSeparatorComponents(
        new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true),
    );

    // 7. Token + Guide (1 TextDisplay)
    container.addTextDisplayComponents(
        new TextDisplayBuilder().setContent(
            '**Token Panel** — Connect Your Token To Start AutoQuest\n' +
            '**Guide** — This bot completes quests automatically and can claim rewards.',
        ),
    );

    // 8. Token buttons
    container.addActionRowComponents(
        new ActionRowBuilder().addComponents(
            makeButton('panel_connect_token', 'Connect Token', ButtonStyle.Secondary, emojis.connect || '🔗'),
            makeButton('panel_check_token', 'Check Token', ButtonStyle.Secondary, emojis.check || '🔍'),
            makeButton('panel_disconnect_token', 'Disconnect', ButtonStyle.Secondary, emojis.disconnect || '❌'),
        ),
    );

    // 9. Copy Status
    container.addActionRowComponents(
        new ActionRowBuilder().addComponents(
            makeButton('panel_copy_status', 'Copy Status', ButtonStyle.Secondary, emojis.copy || '📋'),
        ),
    );

    // Component count (approx):
    // 1 Container + 3 TextDisplay + 2 Separator + 4 ActionRow + 9 Buttons ≈ 19  ✓ well under 40

    return {
        components: [container],
        flags: componentsV2Flags(ephemeral),
    };
}

/**
 * Auto Quest Started – Single Quest
 */
export function buildAutoQuestStartedSingle({
    questName = '<Quest Name>',
    remainingTime = '<Remaining Time>',
    reward = 'No. Orbs/Reward',
    emojis = {},
    ephemeral = false,
} = {}) {
    const container = new ContainerBuilder().setAccentColor(0x00B0F4);

    container.addTextDisplayComponents(
        new TextDisplayBuilder().setContent(
            '## <a:quest:1583837560789147679> Auto Quest Started <a:quest:1583837560789147679>\n\n' +
            `<a:blue_emoji:1584105736009682984> **Quest Name** <a:Arrowwhite_2:1584104632387379322> ${questName}\n` +
            `<a:blue_emoji:1584105736009682984> **Estimated Time** <a:Arrowwhite_2:1584104632387379322> ${remainingTime}\n` +
            `<a:blue_emoji:1584105736009682984> **Reward** <a:Arrowwhite_2:1584104632387379322> ${reward}`,
        ),
    );

    container.addActionRowComponents(
        new ActionRowBuilder().addComponents(
            makeButton('aq_pause', 'Pause Quest', ButtonStyle.Secondary, emojis.pause || '⏸️'),
            makeButton('aq_resume', 'Resume Quest', ButtonStyle.Secondary, emojis.resume || '▶️'),
            makeButton('aq_cancel', 'Cancel Quest', ButtonStyle.Secondary, emojis.cancel || '⏹️'),
        ),
    );

    return {
        components: [container],
        flags: componentsV2Flags(ephemeral),
    };
}

/**
 * Auto Quest Started – All Quests
 */
export function buildAutoQuestStartedAll({
    totalQuest = '<Total Quest That Can Be Completed>',
    completedOutOf = '<Completed Out Of Can Be>',
    remainingTimeAll = '<Remaining Time For All Quest Calc It>',
    questName = '<Quest Name>',
    remainingTime = '<Remaining Time>',
    reward = 'No. Orbs/Reward',
    emojis = {},
    ephemeral = false,
} = {}) {
    const container = new ContainerBuilder().setAccentColor(0x00B0F4);

    container.addTextDisplayComponents(
        new TextDisplayBuilder().setContent(
            '## <a:quest:1583837560789147679> Auto Quest Started <a:quest:1583837560789147679>\n\n' +
            `<a:blue_emoji:1584105736009682984> **Total Quest** <a:Arrowwhite_2:1584104632387379322> ${totalQuest}\n` +
            `<a:blue_emoji:1584105736009682984> **Quest Completed** <a:Arrowwhite_2:1584104632387379322> ${completedOutOf}\n` +
            `<a:blue_emoji:1584105736009682984> **Estimated Time** <a:Arrowwhite_2:1584104632387379322> ${remainingTimeAll}\n\n` +
            `<a:ARROW_2:1584104637974450177> __**Current Quest Details**__\n` +
            `<a:blue_emoji:1584105736009682984> **Quest Name** <a:Arrowwhite_2:1584104632387379322> ${questName}\n` +
            `<a:blue_emoji:1584105736009682984> **Estimated Time** <a:Arrowwhite_2:1584104632387379322> ${remainingTime}\n` +
            `<a:blue_emoji:1584105736009682984> **Reward** <a:Arrowwhite_2:1584104632387379322> ${reward}`,
        ),
    );

    container.addActionRowComponents(
        new ActionRowBuilder().addComponents(
            makeButton('aq_pause', 'Pause Quest', ButtonStyle.Secondary, emojis.pause || '⏸️'),
            makeButton('aq_resume', 'Resume Quest', ButtonStyle.Secondary, emojis.resume || '▶️'),
            makeButton('aq_cancel', 'Cancel Quest', ButtonStyle.Secondary, emojis.cancel || '⏹️'),
        ),
    );

    return {
        components: [container],
        flags: componentsV2Flags(ephemeral),
    };
}
