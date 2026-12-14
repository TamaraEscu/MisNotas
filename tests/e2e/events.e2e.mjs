import assert from 'node:assert/strict';
import { remote } from 'webdriverio';

const driver = await remote({
    hostname: '127.0.0.1',
    port: 4723,
    path: '/',
    capabilities: {
        platformName: 'Android',
        'appium:automationName': 'UiAutomator2',
        'appium:deviceName': 'Pixel 8',
        'appium:udid': 'emulator-5554',
        'appium:platformVersion': '14',
        'appium:appPackage': 'cl.ipss.miseventos',
        'appium:noReset': true
    }
});

try {
    console.log('CP-01: Inicio de MisEventos');

    await driver.activateApp('cl.ipss.miseventos');

    const titulo = await driver.$(
        '//*[@text="Mis eventos"]'
    );

    await titulo.waitForDisplayed({
        timeout: 20000
    });

    assert.equal(await titulo.isDisplayed(), true);

    console.log('RESULTADO: PRUEBA APROBADA');

} catch (error) {
    console.error('RESULTADO: PRUEBA FALLIDA');
    console.error(error.message);
    process.exitCode = 1;

} finally {
    await driver.deleteSession();
}