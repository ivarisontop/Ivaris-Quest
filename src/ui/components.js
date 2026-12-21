import {
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle,
    ContainerBuilder,
    MessageFlags,
    SeparatorBuilder,
    SeparatorSpacingSize,
    TextDisplayBuilder,
    SectionBuilder,
} from 'discord.js';

// Prefer Section + button accessory (chevron look) so the panel works on all
// discord.js versions that support Components V2. True Collapsible can be
// swapped in once the library exposes CollapsibleBuilder stably.
const CollapsibleBuilder = null;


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
            '4. Find the `token` key and copy its value',
        ),
    );
    container.addSeparatorComponents(
        new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true),
    );
    container.addTextDisplayComponents(
        new TextDisplayBuilder().setContent(
            '## 🧷 Step 2: Click the Button Below\n' +
            'Click the button below to open the secure token input form.\n\n' +
            '## 🧷 Step 3: Enter Your Token\n' +
            'Paste your token in the input field and submit.\n\n' +
            '## 🧷 Step 4: Start the Bot\n' +
            'After linking, use `/questall` or your prefix questall command to begin.\n\n' +
            '## 🧷 Step 5: Enjoy!\n' +
            'The bot will automatically complete your quests! 🎉\n\n' +
            '*Your token is encrypted and stored locally on the bot.*',
        ),
    );
    container.addSeparatorComponents(
        new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true),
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
        if (typeof emoji === 'string' && /^\d+$/.test(emoji)) {
            btn.setEmoji({ id: emoji });
        } else if (typeof emoji === 'object') {
            btn.setEmoji(emoji);
        } else {
            btn.setEmoji(emoji); // unicode
        }
    }
    return btn;
}

/**
 * Auto Quest Panel – uses Collapsible sections when available
 * so the UI matches the expandable design in the screenshots.
 */
export function buildAutoQuestPanel({
    totalQuestsDone = '0',
    statusText = '<Status Text>',
    emojis = {},
    ephemeral = false,
} = {}) {
    const container = new ContainerBuilder().setAccentColor(0x00B0F4);

    // Header
    container.addTextDisplayComponents(
        new TextDisplayBuilder().setContent(
            '## <a:quest:1583837560789147679> Auto Quest Panel <a:quest:1583837560789147679>',
        ),
    );
    container.addSeparatorComponents(
        new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true),
    );

    // Intro
    container.addTextDisplayComponents(
        new TextDisplayBuilder().setContent(
            '**<a:ARROW_2:1560523588539256984> Link Your Token & Start Quests\n' +
            '<a:ARROW_2:1584104637974450177> All quests will be completed automatically.\n' +
            '<a:ARROW_2:1560523588539256984> Total Quests Done <a:Arrowwhite_2:1574671861025869996> ' +
            `${totalQuestsDone}**`,
        ),
    );
    container.addSeparatorComponents(
        new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true),
    );

    // ── Premium Access (collapsible) ──────────────────────────────────────
    const premiumContent =
        '__**Status Premium**__\n' +
        `- Add \`${statusText}\`.\n` +
        '- Status must be Online or DND.\n' +
        '- Go to Settings ➜ Data & Privacy ➜ Friends & All Servers.\n\n' +
        '__**Booster Premium**__\n' +
        '- Boost the server once to automatically unlock Premium.';

    if (CollapsibleBuilder) {
        container.addCollapsibleComponents(
            new CollapsibleBuilder()
                .setTitle('Premium Access')
                .setDescription('Click To Get Guide For Premium')
                .addTextDisplayComponents(
                    new TextDisplayBuilder().setContent(premiumContent),
                ),
        );
    } else {
        // Fallback: Section with button accessory (shows the chevron style)
        container.addSectionComponents(
            new SectionBuilder()
                .addTextDisplayComponents(
                    new TextDisplayBuilder().setContent('**Premium Access**\nClick To Get Guide For Premium'),
                )
                .setButtonAccessory(
                    makeButton('panel_premium_info', ' ', ButtonStyle.Secondary, 'ℹ️'),
                ),
        );
        container.addTextDisplayComponents(
            new TextDisplayBuilder().setContent(premiumContent),
        );
    }

    container.addSeparatorComponents(
        new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true),
    );

    // ── AutoQuest (collapsible) ───────────────────────────────────────────
    const autoQuestContent =
        '__**Quest**__\n' +
        '- Completes a specific random quest automatically.\n\n' +
        '__**Quest All**__\n' +
        '- Automatically completes all available quests. [Premium]';

    if (CollapsibleBuilder) {
        container.addCollapsibleComponents(
            new CollapsibleBuilder()
                .setTitle('AutoQuest')
                .setDescription('Press AutoQuest For Launching AutoQuest')
                .addTextDisplayComponents(
                    new TextDisplayBuilder().setContent(autoQuestContent),
                ),
        );
    } else {
        container.addSectionComponents(
            new SectionBuilder()
                .addTextDisplayComponents(
                    new TextDisplayBuilder().setContent('**AutoQuest**\nPress AutoQuest For Launching AutoQuest'),
                )
                .setButtonAccessory(
                    makeButton('panel_autoquest_info', ' ', ButtonStyle.Secondary, '⚡'),
                ),
        );
        container.addTextDisplayComponents(
            new TextDisplayBuilder().setContent(autoQuestContent),
        );
    }

    // Quest / Quest All buttons
    const questEmoji = emojis.quest || emojis.arrow || '⚔️';
    const questAllEmoji = emojis.questall || emojis.fire || '🔥';
    container.addActionRowComponents(
        new ActionRowBuilder().addComponents(
            makeButton('panel_quest', 'Quest', ButtonStyle.Secondary, questEmoji),
            makeButton('panel_quest_all', 'Quest All', ButtonStyle.Secondary, questAllEmoji),
        ),
    );

    container.addSeparatorComponents(
        new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true),
    );

    // ── Quest Claimer (collapsible) ───────────────────────────────────────
    const claimerContent =
        '__**Auto Claim System**__\n' +
        '- 1 Auto Quest Credit = 1 Claim.\n' +
        '- Claim Sequence:\n' +
        '  ○ Highest Orbs ➜ Lower Orbs ➜ Any Other Remaining Orbs.';

    if (CollapsibleBuilder) {
        container.addCollapsibleComponents(
            new CollapsibleBuilder()
                .setTitle('Quest Claimer')
                .setDescription('Press To Claim Quest Automatically')
                .addTextDisplayComponents(
                    new TextDisplayBuilder().setContent(claimerContent),
                ),
        );
    } else {
        container.addSectionComponents(
            new SectionBuilder()
                .addTextDisplayComponents(
                    new TextDisplayBuilder().setContent('**Quest Claimer**\nPress To Claim Quest Automatically'),
                )
                .setButtonAccessory(
                    makeButton('panel_claimer_info', ' ', ButtonStyle.Secondary, '🎁'),
                ),
        );
        container.addTextDisplayComponents(
            new TextDisplayBuilder().setContent(claimerContent),
        );
    }

    const claimEmoji = emojis.claim || '✅';
    const claimAllEmoji = emojis.claimall || '💰';
    const creditEmoji = emojis.credit || '💳';
    container.addActionRowComponents(
        new ActionRowBuilder().addComponents(
            makeButton('panel_claim_quest', 'Claim Quest', ButtonStyle.Secondary, claimEmoji),
            makeButton('panel_claim_all', 'Claim All Quest', ButtonStyle.Secondary, claimAllEmoji),
            makeButton('panel_credit_check', 'Credit Check', ButtonStyle.Secondary, creditEmoji),
        ),
    );

    container.addSeparatorComponents(
        new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true),
    );

    // ── Token Panel (collapsible) ─────────────────────────────────────────
    const tokenContent = 'Link your token to start Auto Quest & Auto Claim.';

    if (CollapsibleBuilder) {
        container.addCollapsibleComponents(
            new CollapsibleBuilder()
                .setTitle('Token Panel')
                .setDescription('Connect Your Token To Start AutoQuest')
                .addTextDisplayComponents(
                    new TextDisplayBuilder().setContent(tokenContent),
                ),
        );
    } else {
        container.addSectionComponents(
            new SectionBuilder()
                .addTextDisplayComponents(
                    new TextDisplayBuilder().setContent('**Token Panel**\nConnect Your Token To Start AutoQuest'),
                )
                .setButtonAccessory(
                    makeButton('panel_token_info', ' ', ButtonStyle.Secondary, '🔑'),
                ),
        );
        container.addTextDisplayComponents(
            new TextDisplayBuilder().setContent(tokenContent),
        );
    }

    const connectEmoji = emojis.connect || '🔗';
    const checkEmoji = emojis.check || '🔍';
    const disconnectEmoji = emojis.disconnect || '❌';
    container.addActionRowComponents(
        new ActionRowBuilder().addComponents(
            makeButton('panel_connect_token', 'Connect Token', ButtonStyle.Secondary, connectEmoji),
            makeButton('panel_check_token', 'Check Token', ButtonStyle.Secondary, checkEmoji),
            makeButton('panel_disconnect_token', 'Disconnect Token', ButtonStyle.Secondary, disconnectEmoji),
        ),
    );

    container.addSeparatorComponents(
        new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true),
    );

    // ── Guide (collapsible) ───────────────────────────────────────────────
    const guideContent =
        'This automated Auto Quest Bot completes all your quests automatically and can also claim rewards from all your completed quests.';

    if (CollapsibleBuilder) {
        container.addCollapsibleComponents(
            new CollapsibleBuilder()
                .setTitle('Guide')
                .setDescription('AutoQuest Bot Full Guide')
                .addTextDisplayComponents(
                    new TextDisplayBuilder().setContent(guideContent),
                ),
        );
    } else {
        container.addSectionComponents(
            new SectionBuilder()
                .addTextDisplayComponents(
                    new TextDisplayBuilder().setContent('**Guide**\nAutoQuest Bot Full Guide'),
                )
                .setButtonAccessory(
                    makeButton('panel_guide_info', ' ', ButtonStyle.Secondary, '📖'),
                ),
        );
        container.addTextDisplayComponents(
            new TextDisplayBuilder().setContent(guideContent),
        );
    }

    // Copy Status button
    const copyEmoji = emojis.copy || '📋';
    container.addActionRowComponents(
        new ActionRowBuilder().addComponents(
            makeButton('panel_copy_status', 'Copy Status', ButtonStyle.Secondary, copyEmoji),
        ),
    );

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
            '## <a:quest:1583837560789147679> Auto Quest Started <a:quest:1583837560789147679>',
        ),
    );
    container.addSeparatorComponents(
        new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true),
    );

    container.addTextDisplayComponents(
        new TextDisplayBuilder().setContent(
            '<a:blue_emoji:1584105736009682984> **Quest Name** <a:Arrowwhite_2:1584104632387379322> ' + questName + '\n' +
            '<a:blue_emoji:1584105736009682984> **Estimated Time** <a:Arrowwhite_2:1584104632387379322> ' + remainingTime + '\n' +
            '<a:blue_emoji:1584105736009682984> **Reward** <a:Arrowwhite_2:1584104632387379322> ' + reward,
        ),
    );

    const pauseEmoji = emojis.pause || '⏸️';
    const resumeEmoji = emojis.resume || '▶️';
    const cancelEmoji = emojis.cancel || '⏹️';

    container.addActionRowComponents(
        new ActionRowBuilder().addComponents(
            makeButton('aq_pause', 'Pause Quest', ButtonStyle.Secondary, pauseEmoji),
            makeButton('aq_resume', 'Resume Quest', ButtonStyle.Secondary, resumeEmoji),
        ),
    );
    container.addActionRowComponents(
        new ActionRowBuilder().addComponents(
            makeButton('aq_cancel', 'Cancel Quest', ButtonStyle.Secondary, cancelEmoji),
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
            '## <a:quest:1583837560789147679> Auto Quest Started <a:quest:1583837560789147679>',
        ),
    );
    container.addSeparatorComponents(
        new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true),
    );

    container.addTextDisplayComponents(
        new TextDisplayBuilder().setContent(
            '<a:blue_emoji:1584105736009682984> **Total Quest** <a:Arrowwhite_2:1584104632387379322> ' + totalQuest + '\n' +
            '<a:blue_emoji:1584105736009682984> **Quest Completed** <a:Arrowwhite_2:1584104632387379322> ' + completedOutOf + '\n' +
            '<a:blue_emoji:1584105736009682984> **Estimated Time** <a:Arrowwhite_2:1584104632387379322> ' + remainingTimeAll,
        ),
    );
    container.addSeparatorComponents(
        new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true),
    );

    container.addTextDisplayComponents(
        new TextDisplayBuilder().setContent(
            '<a:ARROW_2:1584104637974450177> __**Current Quest Details**__\n' +
            '<a:blue_emoji:1584105736009682984> **Quest Name** <a:Arrowwhite_2:1584104632387379322> ' + questName + '\n' +
            '<a:blue_emoji:1584105736009682984> **Estimated Time** <a:Arrowwhite_2:1584104632387379322> ' + remainingTime + '\n' +
            '<a:blue_emoji:1584105736009682984> **Reward** <a:Arrowwhite_2:1584104632387379322> ' + reward,
        ),
    );

    const pauseEmoji = emojis.pause || '⏸️';
    const resumeEmoji = emojis.resume || '▶️';
    const cancelEmoji = emojis.cancel || '⏹️';

    container.addActionRowComponents(
        new ActionRowBuilder().addComponents(
            makeButton('aq_pause', 'Pause Quest', ButtonStyle.Secondary, pauseEmoji),
            makeButton('aq_resume', 'Resume Quest', ButtonStyle.Secondary, resumeEmoji),
        ),
    );
    container.addActionRowComponents(
        new ActionRowBuilder().addComponents(
            makeButton('aq_cancel', 'Cancel Quest', ButtonStyle.Secondary, cancelEmoji),
        ),
    );

    return {
        components: [container],
        flags: componentsV2Flags(ephemeral),
    };
}
