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
        .setStyle(ButtonStyle.Primary);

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

/**
 * Auto Quest Panel (Components V2) matching the provided design.
 * Uses compressible sections via separators + text displays.
 */
export function buildAutoQuestPanel({
    totalQuestsDone = '<Total Quest Done Count>',
    statusText = '<Status Text>',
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

    // Premium Access section
    container.addTextDisplayComponents(
        new TextDisplayBuilder().setContent('**Premium Access**\nClick To Get Guide For Premium'),
    );
    container.addSeparatorComponents(
        new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true),
    );

    // Status Premium
    container.addTextDisplayComponents(
        new TextDisplayBuilder().setContent(
            '__**Status Premium**__\n' +
            `- Add \`${statusText}\`.\n` +
            '- Status must be Online or DND.\n' +
            '- Go to Settings ➜ Data & Privacy ➜ Friends & All Servers.',
        ),
    );

    // Booster Premium
    container.addTextDisplayComponents(
        new TextDisplayBuilder().setContent(
            '__**Booster Premium**__\n' +
            '- Boost the server once to automatically unlock Premium.',
        ),
    );
    container.addSeparatorComponents(
        new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true),
    );

    // AutoQuest section
    container.addTextDisplayComponents(
        new TextDisplayBuilder().setContent(
            '**AutoQuest**\nPress AutoQuest For Launching AutoQuest',
        ),
    );
    container.addTextDisplayComponents(
        new TextDisplayBuilder().setContent(
            '__**Quest**__\n' +
            '- Completes a specific random quest automatically.\n\n' +
            '__**Quest All**__\n' +
            '- Automatically completes all available quests. [Premium]',
        ),
    );

    // Buttons for Quest / Quest All
    const questRow = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
            .setCustomId('panel_quest')
            .setLabel('Quest')
            .setStyle(ButtonStyle.Secondary)
            .setEmoji('🔗'),
        new ButtonBuilder()
            .setCustomId('panel_quest_all')
            .setLabel('Quest All')
            .setStyle(ButtonStyle.Secondary)
            .setEmoji('🔗'),
    );
    container.addActionRowComponents(questRow);

    container.addSeparatorComponents(
        new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true),
    );

    // Quest Claimer
    container.addTextDisplayComponents(
        new TextDisplayBuilder().setContent(
            '**Quest Claimer**\nPress To Claim Quest Automatically\n\n' +
            '__**Auto Claim System**__\n' +
            '- 1 Auto Quest Credit = 1 Claim.\n' +
            '- Claim Sequence:\n' +
            '  ○ Highest Orbs ➜ Lower Orbs ➜ Any Other Remaining Orbs.',
        ),
    );

    const claimRow = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
            .setCustomId('panel_claim_quest')
            .setLabel('Claim Quest')
            .setStyle(ButtonStyle.Secondary)
            .setEmoji('🔗'),
        new ButtonBuilder()
            .setCustomId('panel_claim_all')
            .setLabel('Claim All Quest')
            .setStyle(ButtonStyle.Secondary)
            .setEmoji('🔗'),
        new ButtonBuilder()
            .setCustomId('panel_credit_check')
            .setLabel('Credit Check')
            .setStyle(ButtonStyle.Secondary)
            .setEmoji('🔗'),
    );
    container.addActionRowComponents(claimRow);

    container.addSeparatorComponents(
        new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true),
    );

    // Token Panel
    container.addTextDisplayComponents(
        new TextDisplayBuilder().setContent(
            '**Token Panel**\nConnect Your Token To Start AutoQuest\n\n' +
            'Link your token to start Auto Quest & Auto Claim.',
        ),
    );

    const tokenRow = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
            .setCustomId('panel_connect_token')
            .setLabel('Connect Token')
            .setStyle(ButtonStyle.Secondary)
            .setEmoji('🔗'),
        new ButtonBuilder()
            .setCustomId('panel_check_token')
            .setLabel('Check Token')
            .setStyle(ButtonStyle.Secondary)
            .setEmoji('🔗'),
        new ButtonBuilder()
            .setCustomId('panel_disconnect_token')
            .setLabel('Disconnect Token')
            .setStyle(ButtonStyle.Secondary)
            .setEmoji('🔗'),
    );
    container.addActionRowComponents(tokenRow);

    container.addSeparatorComponents(
        new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true),
    );

    // Guide
    container.addTextDisplayComponents(
        new TextDisplayBuilder().setContent(
            '**Guide**\nAutoQuest Bot Full Guide\n\n' +
            'This automated Auto Quest Bot completes all your quests automatically and can also claim rewards from all your completed quests.',
        ),
    );

    // Copy Status button (for Status Premium)
    const statusRow = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
            .setCustomId('panel_copy_status')
            .setLabel('Copy Status')
            .setStyle(ButtonStyle.Secondary)
            .setEmoji('🔗'),
    );
    container.addActionRowComponents(statusRow);

    return {
        components: [container],
        flags: componentsV2Flags(ephemeral),
    };
}

/**
 * Auto Quest Started – Single Quest (DM / response)
 */
export function buildAutoQuestStartedSingle({
    questName = '<Quest Name>',
    remainingTime = '<Remaining Time>',
    reward = 'No. Orbs/Reward',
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

    const controlRow = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
            .setCustomId('aq_pause')
            .setLabel('Pause Quest')
            .setStyle(ButtonStyle.Secondary)
            .setEmoji('🔗'),
        new ButtonBuilder()
            .setCustomId('aq_resume')
            .setLabel('Resume Quest')
            .setStyle(ButtonStyle.Secondary)
            .setEmoji('🔗'),
    );
    container.addActionRowComponents(controlRow);

    const cancelRow = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
            .setCustomId('aq_cancel')
            .setLabel('Cancel Quest')
            .setStyle(ButtonStyle.Secondary)
            .setEmoji('🔗'),
    );
    container.addActionRowComponents(cancelRow);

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

    const controlRow = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
            .setCustomId('aq_pause')
            .setLabel('Pause Quest')
            .setStyle(ButtonStyle.Secondary)
            .setEmoji('🔗'),
        new ButtonBuilder()
            .setCustomId('aq_resume')
            .setLabel('Resume Quest')
            .setStyle(ButtonStyle.Secondary)
            .setEmoji('🔗'),
    );
    container.addActionRowComponents(controlRow);

    const cancelRow = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
            .setCustomId('aq_cancel')
            .setLabel('Cancel Quest')
            .setStyle(ButtonStyle.Secondary)
            .setEmoji('🔗'),
    );
    container.addActionRowComponents(cancelRow);

    return {
        components: [container],
        flags: componentsV2Flags(ephemeral),
    };
}
