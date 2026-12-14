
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
    console.log('CP-03: Verificacion de fotografia y GPS');

    await driver.activateApp('cl.ipss.miseventos');

    // Buscar evento creado en CP-02
    const evento = await driver.$(
    '(//android.widget.Button[starts-with(@text,"Editar: Evento E2E")])[1]'
    );

    await evento.waitForDisplayed({ timeout: 20000 });

    console.log('Evento encontrado: ' + await evento.getText());

    await evento.click();

    await driver.pause(1000);

    // Ocultar teclado si está abierto
    if (await driver.isKeyboardShown()) {
    await driver.hideKeyboard();
    }

    // Verificar fotografia
    const fotografia = await driver.$(
        '//android.widget.Image'
    );

    await fotografia.waitForDisplayed({ timeout: 15000 });

    assert.equal(await fotografia.isDisplayed(), true);

    console.log('Fotografia: OK');

    // Verificar ubicacion GPS
    const ubicacion = await driver.$(
        '//*[starts-with(@text,"Ubicación:")]'
    );

    await ubicacion.waitForDisplayed({ timeout: 15000 });

    const textoGPS = await ubicacion.getText();

    const coordenadas = textoGPS.match(
        /(-?\d+\.\d+)\s*,\s*(-?\d+\.\d+)/
    );

    assert.ok(coordenadas, 'No se encontraron coordenadas GPS');

    const latitud = Number(coordenadas[1]);
    const longitud = Number(coordenadas[2]);

    assert.ok(latitud >= -90 && latitud <= 90);
    assert.ok(longitud >= -180 && longitud <= 180);

    console.log('Latitud: ' + latitud);
    console.log('Longitud: ' + longitud);
    console.log('Ubicacion GPS: OK');

    await driver.saveScreenshot('cp03-exitoso.png');

    console.log('RESULTADO: PRUEBA APROBADA');

} catch (error) {
    console.error('RESULTADO: PRUEBA FALLIDA');
    console.error(error.message);

    await driver.saveScreenshot('cp03-error.png');

    process.exitCode = 1;

} finally {
    await driver.deleteSession();
}
