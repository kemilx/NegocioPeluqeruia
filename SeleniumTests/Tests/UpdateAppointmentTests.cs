using OpenQA.Selenium;
using SeleniumTests.Infrastructure;
using SeleniumTests.Pages;

namespace SeleniumTests.Tests;

[TestFixture]
[Category("HU04-ActualizarCita")]
public sealed class UpdateAppointmentTests : BrowserTestBase
{
    [Test]
    [Category("CaminoFeliz")]
    public void CambioDeNombre_ActualizaLaCita()
    {
        var page = new AppointmentsPage(Driver);
        page.Open();
        page.Edit("Carlos Ramírez");
        SetClient("Carlos Actualizado");
        page.Save();
        Assert.That(page.ContainsClient("Carlos Actualizado"), Is.True);
    }

    [Test]
    [Category("Negativa")]
    public void NombreVacio_NoPermiteActualizar()
    {
        var page = new AppointmentsPage(Driver);
        page.Open();
        page.Edit("Carlos Ramírez");
        SetClient("");
        page.Save();
        Assert.That(page.ClientValidationMessage, Is.Not.Empty);
    }

    [Test]
    [Category("Limites")]
    public void NotasDeDoscientosCaracteres_SeGuardanCompletas()
    {
        var notes = new string('N', 200);
        var page = new AppointmentsPage(Driver);
        page.Open();
        page.Edit("Carlos Ramírez");
        var input = Driver.FindElement(By.Id("appointmentNotes"));
        input.Clear();
        input.SendKeys(notes);
        page.Save();
        page.Edit("Carlos Ramírez");
        Assert.That(page.NotesValue, Has.Length.EqualTo(200));
    }

    private void SetClient(string value)
    {
        var input = Driver.FindElement(By.Id("appointmentClient"));
        input.Clear();
        input.SendKeys(value);
    }
}
