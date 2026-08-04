using SeleniumTests.Infrastructure;
using SeleniumTests.Pages;

namespace SeleniumTests.Tests;

[TestFixture]
[Category("HU03-ConsultarClientes")]
public sealed class ReadClientsTests : BrowserTestBase
{
    [Test]
    [Category("CaminoFeliz")]
    public void NombreExistente_MuestraElCliente()
    {
        var page = new AppointmentsPage(Driver);
        page.SearchClient("Carlos");
        Assert.That(page.ClientCardExists("Carlos Ramírez"), Is.True);
    }

    [Test]
    [Category("Negativa")]
    public void NombreInexistente_MuestraSinResultados()
    {
        var page = new AppointmentsPage(Driver);
        page.SearchClient("Cliente que no existe");
        Assert.That(page.NoClientResults, Is.True);
    }

    [Test]
    [Category("Limites")]
    public void TelefonoCompleto_DeDoceCaracteresEncuentraCoincidenciaExacta()
    {
        var page = new AppointmentsPage(Driver);
        page.SearchClient("809-555-0104");
        Assert.That(page.ClientCardExists("Carlos Ramírez"), Is.True);
    }
}
