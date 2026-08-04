using SeleniumTests.Infrastructure;
using SeleniumTests.Pages;

namespace SeleniumTests.Tests;

[TestFixture]
[Category("HU05-EliminarCita")]
public sealed class DeleteAppointmentTests : BrowserTestBase
{
    [Test]
    [Category("CaminoFeliz")]
    public void ConfirmarEliminacion_QuitaLaCita()
    {
        var page = new AppointmentsPage(Driver);
        page.Open();
        page.Delete("Carlos Ramírez", confirm: true);
        Assert.That(page.ContainsClient("Carlos Ramírez"), Is.False);
    }

    [Test]
    [Category("Negativa")]
    public void CancelarConfirmacion_ConservaLaCita()
    {
        var page = new AppointmentsPage(Driver);
        page.Open();
        page.Delete("Carlos Ramírez", confirm: false);
        Assert.That(page.ContainsClient("Carlos Ramírez"), Is.True);
    }

    [Test]
    [Category("Limites")]
    public void EliminarUnicaCitaConNombreEspecifico_NoAfectaLasDemas()
    {
        var page = new AppointmentsPage(Driver);
        page.Open();
        page.BeginNew();
        page.Fill("Cita Única");
        page.Save();
        page.Delete("Cita Única", confirm: true);
        Assert.Multiple(() =>
        {
            Assert.That(page.ContainsClient("Cita Única"), Is.False);
            Assert.That(page.ContainsClient("Carlos Ramírez"), Is.True);
        });
    }
}
