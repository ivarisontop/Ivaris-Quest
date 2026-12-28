import {
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle,
    CollapsibleBuilder,
    CollapsibleItemBuilder,
    ContainerBuilder,
    MessageFlags,
    SeparatorBuilder,
    SeparatorSpacingSize,
    TextDisplayBuilder,
} from 'discord.js';
import { getEmoji, getAllEmojis } from '../handlers/emoji.js';

export const COMPONENTS_V2_FLAGS = MessageFlags.IsComponentsV2;

export function componentsV2Flags(ephemeral = false) {
    return MessageFlags.IsComponentsV2 | (ephemeral ? MessageFlags.Ephemeral : 0);
}

/** Resolve a named emoji: prefers uploaded app emoji, else raw source mention fallback */
function e(name, fallback = '') {
    const val = getEmoji(name);
    if (val) return val;
    return fallback;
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
    return { components: [container], flags: componentsV2Flags(ephemeral) };
}

export function buildLinkCard({ ephemeral = false } = {}) {
    const button = new ButtonBuilder()
        .setCustomId('link_prompt')
        .setLabel('Click Here to Link Your Account')
        .setStyle(ButtonStyle.Primary);

    const container = new ContainerBuilder().setAccentColor(0x5865F2);
    container.addTextDisplayComponents(
        new TextDisplayBuilder().setContent(
            '# Link Your Discord Account\n' +
            'Follow the steps below to link your Discord account to the bot:',
        ),
    );
    container.addSeparatorComponents(
        new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true),
    );
    container.addTextDisplayComponents(
        new TextDisplayBuilder().setContent(
            '## Step 1: Get Your Token\n' +
            '1. Open Discord in your browser\n' +
            '2. Press `Ctrl+Shift+I` (Windows) or `Cmd+Option+I` (Mac)\n' +
            '3. Go to **Application → Storage → Local Storage → https://discord.com/**\n' +
            '4. Find the `token` key and copy its value\n\n' +
            '## Step 2–5\n' +
            'Click the button below → paste token → use `/questall` or `,questall` → enjoy!\n\n' +
            '*Your token is encrypted and stored securely.*',
        ),
    );
    container.addActionRowComponents(new ActionRowBuilder().addComponents(button));
    return { components: [container], flags: componentsV2Flags(ephemeral) };
}

function btn(customId, label, style = ButtonStyle.Secondary) {
    return new ButtonBuilder().setCustomId(customId).setLabel(label).setStyle(style);
}

/**
 * Auto Quest Panel – native Discord Collapsible + source emoji text.
 * After bootstrapSourceEmojis() runs, getEmoji() returns application emoji markdown.
 */
export function buildAutoQuestPanel({
    totalQuestsDone = '0',
    statusText = '<Status Text>',
    pcGuideUrl = null,
    mobileGuideUrl = null,
    ephemeral = false,
} = {}) {
    // Source fallbacks (IDs you provided) — used until app emojis are uploaded
    const quest = e('quest', '<a:quest:1583837560789147679>');
    const arrow = e('arrow', '<a:ARROW_2:1560523588539256984>');
    const arrow2 = e('arrow2', '<a:ARROW_2:1584104637974450177>');
    const arrowWhite = e('arrowwhite', '<a:Arrowwhite_2:1574671861025869996>');

    const container = new ContainerBuilder().setAccentColor(0x00B0F4);

    // Header
    container.addTextDisplayComponents(
        new TextDisplayBuilder().setContent(
            `## ${quest} Auto Quest Panel ${quest}\n\n` +
            `**${arrow} Link Your Token & Start Quests\n` +
            `${arrow2} All quests will be completed automatically.\n` +
            `${arrow} Total Quests Done ${arrowWhite} ${totalQuestsDone}**`,
        ),
    );
    container.addSeparatorComponents(
        new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Small).setDivider(true),
    );

    const collapsible = new CollapsibleBuilder().addItems(
        // Premium Access
        new CollapsibleItemBuilder()
            .setLabel('Premium Access')
            .setDescription('Click To Get Guide For Premium')
            .addTextDisplayComponents(
                new TextDisplayBuilder().setContent(
                    '__**Status Premium**__\n' +
                    `- Add \`${statusText}\`.\n` +
                    '- Status must be Online or DND.\n' +
                    '- Go to Settings ➜ Data & Privacy ➜ Friends & All Servers.\n\n' +
                    '__**Booster Premium**__\n' +
                    '- Boost the server once to automatically unlock Premium.',
                ),
            )
            .addActionRowComponents(
                new ActionRowBuilder().addComponents(btn('panel_copy_status', 'Copy Status')),
            ),

        // AutoQuest
        new CollapsibleItemBuilder()
            .setLabel('AutoQuest')
            .setDescription('Press AutoQuest For Launching AutoQuest')
            .addTextDisplayComponents(
                new TextDisplayBuilder().setContent(
                    '__**Quest**__\n' +
                    '- Completes a specific random quest automatically.\n\n' +
                    '__**Quest All**__\n' +
                    '- Automatically completes all available quests. [Premium]',
                ),
            )
            .addActionRowComponents(
                new ActionRowBuilder().addComponents(
                    btn('panel_quest', 'Quest'),
                    btn('panel_quest_all', 'Quest All'),
                ),
            ),

        // Token Panel
        new CollapsibleItemBuilder()
            .setLabel('Token Panel')
            .setDescription('Connect Your Token To Start AutoQuest')
            .addTextDisplayComponents(
                new TextDisplayBuilder().setContent(
                    'Link your token to start Auto Quest & Auto Claim.',
                ),
            )
            .addActionRowComponents(
                new ActionRowBuilder().addComponents(
                    btn('panel_connect_token', 'Connect Token'),
                    btn('panel_check_token', 'Check Token'),
                ),
            )
            .addActionRowComponents(
                new ActionRowBuilder().addComponents(
                    btn('panel_disconnect_token', 'Disconnect Token'),
                ),
            ),

        // Guide
        (() => {
            const item = new CollapsibleItemBuilder()
                .setLabel('Guide')
                .setDescription('AutoQuest Bot Full Guide')
                .addTextDisplayComponents(
                    new TextDisplayBuilder().setContent(
                        'This automated Auto Quest Bot completes all your quests automatically and can also claim rewards from all your completed quests.\n\n' +
                        "Don't Know How To Get Token??",
                    ),
                );

            const guideBtns = [];
            if (pcGuideUrl) {
                guideBtns.push(
                    new ButtonBuilder().setLabel('Pc/Laptop Guide').setStyle(ButtonStyle.Link).setURL(pcGuideUrl),
                );
            } else {
                guideBtns.push(btn('panel_pc_guide', 'Pc/Laptop Guide'));
            }
            if (mobileGuideUrl) {
                guideBtns.push(
                    new ButtonBuilder().setLabel('Mobile Guide').setStyle(ButtonStyle.Link).setURL(mobileGuideUrl),
                );
            } else {
                guideBtns.push(btn('panel_mobile_guide', 'Mobile Guide'));
            }
            item.addActionRowComponents(new ActionRowBuilder().addComponents(...guideBtns));
            return item;
        })(),
    );

    container.addCollapsibleComponents(collapsible);

    return {
        components: [container],
        flags: componentsV2Flags(ephemeral),
    };
}

export function buildAutoQuestStartedSingle({
    questName = '<Quest Name>',
    remainingTime = '<Remaining Time>',
    reward = 'No. Orbs/Reward',
    ephemeral = false,
} = {}) {
    const quest = e('quest', '<a:quest:1583837560789147679>');
    const blue = e('blue', '<a:blue_emoji:1584105736009682984>');
    const arrowW = e('arrowwhite2', '<a:Arrowwhite_2:1584104632387379322>');

    const container = new ContainerBuilder().setAccentColor(0x00B0F4);
    container.addTextDisplayComponents(
        new TextDisplayBuilder().setContent(
            `## ${quest} Auto Quest Started ${quest}\n\n` +
            `${blue} **Quest Name** ${arrowW} ${questName}\n` +
            `${blue} **Estimated Time** ${arrowW} ${remainingTime}\n` +
            `${blue} **Reward** ${arrowW} ${reward}`,
        ),
    );
    container.addActionRowComponents(
        new ActionRowBuilder().addComponents(
            btn('aq_pause', 'Pause Quest'),
            btn('aq_resume', 'Resume Quest'),
            btn('aq_cancel', 'Cancel Quest'),
        ),
    );
    return { components: [container], flags: componentsV2Flags(ephemeral) };
}

export function buildAutoQuestStartedAll({
    totalQuest = '<Total Quest That Can Be Completed>',
    completedOutOf = '<Completed Out Of Can Be>',
    remainingTimeAll = '<Remaining Time For All Quest Calc It>',
    questName = '<Quest Name>',
    remainingTime = '<Remaining Time>',
    reward = 'No. Orbs/Reward',
    ephemeral = false,
} = {}) {
    const quest = e('quest', '<a:quest:1583837560789147679>');
    const blue = e('blue', '<a:blue_emoji:1584105736009682984>');
    const arrowW = e('arrowwhite2', '<a:Arrowwhite_2:1584104632387379322>');
    const arrow2 = e('arrow2', '<a:ARROW_2:1584104637974450177>');

    const container = new ContainerBuilder().setAccentColor(0x00B0F4);
    container.addTextDisplayComponents(
        new TextDisplayBuilder().setContent(
            `## ${quest} Auto Quest Started ${quest}\n\n` +
            `${blue} **Total Quest** ${arrowW} ${totalQuest}\n` +
            `${blue} **Quest Completed** ${arrowW} ${completedOutOf}\n` +
            `${blue} **Estimated Time** ${arrowW} ${remainingTimeAll}\n\n` +
            `${arrow2} __**Current Quest Details**__\n` +
            `${blue} **Quest Name** ${arrowW} ${questName}\n` +
            `${blue} **Estimated Time** ${arrowW} ${remainingTime}\n` +
            `${blue} **Reward** ${arrowW} ${reward}`,
        ),
    );
    container.addActionRowComponents(
        new ActionRowBuilder().addComponents(
            btn('aq_pause', 'Pause Quest'),
            btn('aq_resume', 'Resume Quest'),
            btn('aq_cancel', 'Cancel Quest'),
        ),
    );
    return { components: [container], flags: componentsV2Flags(ephemeral) };
}
