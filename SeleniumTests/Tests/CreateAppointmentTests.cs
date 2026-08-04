using SeleniumTests.Infrastructure;
using SeleniumTests.Pages;

namespace SeleniumTests.Tests;

[TestFixture]
[Category("HU02-CrearCita")]
public sealed class CreateAppointmentTests : BrowserTestBase
{
    [Test]
    [Category("CaminoFeliz")]
    public void DatosValidos_CreanUnaCita()
    {
        var page = new AppointmentsPage(Driver);
        page.Open();
        page.BeginNew();
        page.Fill("Laura Gómez");
        page.Save();
        Assert.That(page.ContainsClient("Laura Gómez"), Is.True);
    }

    [Test]
    [Category("Negativa")]
    public void ClienteVacio_NoPermiteCrearLaCita()
    {
        var page = new AppointmentsPage(Driver);
        page.Open();
        page.BeginNew();
        page.Fill("");
        page.Save();
        Assert.That(page.ClientValidationMessage, Is.Not.Empty);
    }

    [Test]
    [Category("Limites")]
    public void ClienteConSesentaCaracteres_SeAcepta()
    {
        var client = new string('A', 60);
        var page = new AppointmentsPage(Driver);
        page.Open();
        page.BeginNew();
        page.Fill(client);
        page.Save();
        Assert.That(page.ContainsClient(client), Is.True);
    }
}
