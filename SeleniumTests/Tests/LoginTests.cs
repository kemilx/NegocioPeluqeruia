using SeleniumTests.Infrastructure;
using SeleniumTests.Pages;

namespace SeleniumTests.Tests;

[TestFixture]
[Category("HU01-Login")]
public sealed class LoginTests : BrowserTestBase
{
    protected override bool LoginBeforeTest => false;

    [Test]
    [Category("CaminoFeliz")]
    public void CredencialesValidas_PermitenIngresar()
    {
        var page = new LoginPage(Driver);
        page.Login("admin", "Navaja2026");
        Assert.That(page.DashboardVisible, Is.True);
    }

    [Test]
    [Category("Negativa")]
    public void ContrasenaIncorrecta_MuestraError()
    {
        var page = new LoginPage(Driver);
        page.Login("admin", "incorrecta");
        Assert.That(page.Error, Does.Contain("incorrectos"));
        Assert.That(page.DashboardVisible, Is.False);
    }

    [Test]
    [Category("Limites")]
    public void UsuarioMayorAlMaximo_SeLimitaATreintaCaracteres()
    {
        var page = new LoginPage(Driver);
        page.Login(new string('a', 31), "Navaja2026");
        Assert.Multiple(() =>
        {
            Assert.That(page.UsernameLength, Is.EqualTo(30));
            Assert.That(page.Error, Does.Contain("incorrectos"));
        });
    }
}
