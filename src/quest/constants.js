import { randomUUID } from 'node:crypto';

/**
 * Discord client fingerprints.
 * Chrome in UA must be 150+ (Discord patched older UA strings).
 */
export class Constants {
    static CLIENT_VERSION = '1.0.9215';
    static BUILD_NUMBER = 352_061;
    static NATIVE_BUILD = 75_120;
    static CHROME = '150.0.7634.110'; // 150+ required
    static ELECTRON = '37.6.0';

    static USER_AGENT =
        `Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) ` +
        `discord/${Constants.CLIENT_VERSION} Chrome/${Constants.CHROME} Electron/${Constants.ELECTRON} Safari/537.36`;

    static Properties = {
        os: 'Windows',
        browser: 'Discord Client',
        release_channel: 'stable',
        client_version: Constants.CLIENT_VERSION,
        os_version: '10.0.19045',
        os_arch: 'x64',
        app_arch: 'x64',
        system_locale: 'en-US',
        has_client_mods: false,
        client_launch_id: randomUUID(),
        browser_user_agent: Constants.USER_AGENT,
        browser_version: Constants.ELECTRON,
        os_sdk_version: '19045',
        client_build_number: Constants.BUILD_NUMBER,
        native_build_number: Constants.NATIVE_BUILD,
        client_event_source: null,
        launch_signature: randomUUID(),
        client_heartbeat_session_id: randomUUID(),
        client_app_state: 'focused',
    };
}
