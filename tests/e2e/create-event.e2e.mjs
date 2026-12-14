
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

async function pulsar(selector) {
    const elemento = await driver.$(selector);
    await elemento.waitForDisplayed({ timeout: 20000 });
    await elemento.click();
}

try {
    console.log('CP-02: Creacion automatizada de evento');

    await driver.activateApp('cl.ipss.miseventos');

    const tituloEvento = `Evento E2E ${Date.now()}`;

    // Abrir formulario de nuevo evento
await pulsar(
    '//*[@text="+ Nuevo evento" or @content-desc="+ Nuevo evento"]'
);

// Verificar que se abrió el formulario correcto
const formulario = await driver.$(
    '//*[@text="Nuevo evento"]'
);

await formulario.waitForDisplayed({ timeout: 10000 });

    // Ingresar titulo
    const titulo = await driver.$(
        '(//android.widget.EditText)[2]'
    );

    await titulo.waitForDisplayed({ timeout: 15000 });
    await titulo.setValue(tituloEvento);

    // Ingresar descripcion
    const descripcion = await driver.$(
        '(//android.widget.EditText)[3]'
    );

    await descripcion.setValue(
        'Evento creado mediante una prueba automatizada con Appium.'
    );

    if (await driver.isKeyboardShown()) {
        await driver.hideKeyboard();
    }

    // Abrir camara
    await pulsar(
        '//*[contains(@text,"Tomar foto") or contains(@content-desc,"Tomar foto")]'
    );

    // Capturar fotografia
    await pulsar(
        '//*[contains(@content-desc,"Capture") or contains(@content-desc,"Shutter") or contains(@content-desc,"Take photo")]'
    );

    // Confirmar fotografia
    await pulsar(
        '//*[contains(@content-desc,"Done") or contains(@content-desc,"Confirm") or contains(@content-desc,"OK")]'
    );

    // Guardar evento
    await pulsar(
        '//*[@text="Guardar" or @content-desc="Guardar"]'
    );

    // Autorizar ubicacion si aparece el permiso
    const permiso = await driver.$(
        '//*[@text="While using the app"]'
    );

    if (await permiso.isExisting()) {
        await permiso.click();
    }

    // Verificar que el evento aparece en el listado
    const evento = await driver.$(
        `//*[@text="${tituloEvento}"]`
    );

    await evento.waitForDisplayed({ timeout: 60000 });

    assert.equal(await evento.isDisplayed(), true);

    console.log('Evento creado: ' + tituloEvento);
    console.log('RESULTADO: PRUEBA APROBADA');

} catch (error) {
    console.error('RESULTADO: PRUEBA FALLIDA');
    console.error(error.message);

    await driver.saveScreenshot('cp02-error.png');

    process.exitCode = 1;

} finally {
    await driver.deleteSession();
}
