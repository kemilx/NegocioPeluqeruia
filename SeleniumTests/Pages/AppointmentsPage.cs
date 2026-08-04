using OpenQA.Selenium;
using OpenQA.Selenium.Support.UI;
using SeleniumTests.Infrastructure;

namespace SeleniumTests.Pages;

internal sealed class AppointmentsPage(IWebDriver driver)
{
    public void Open()
    {
        driver.FindElement(By.CssSelector("[data-section='appointments']")).Click();
        TestDelay.Wait();
    }

    public void BeginNew()
    {
        driver.FindElement(By.Id("newAppointmentButton")).Click();
        TestDelay.Wait();
    }

    public void Fill(string client, string phone = "809-555-0199", string? notes = null)
    {
        Set(By.Id("appointmentClient"), client);
        Set(By.Id("appointmentPhone"), phone);
        SetDomValue(By.Id("appointmentDate"), DateTime.Today.ToString("yyyy-MM-dd"));
        SetDomValue(By.Id("appointmentTime"), "09:30");
        if (notes is not null) Set(By.Id("appointmentNotes"), notes);
    }

    public void Save()
    {
        driver.FindElement(By.CssSelector("#appointmentForm button[type='submit']")).Click();
        TestDelay.Wait();
    }

    public bool ContainsClient(string client) => driver.FindElements(RowByClient(client)).Count > 0;

    public string ClientValidationMessage => driver.FindElement(By.Id("appointmentClient")).GetDomProperty("validationMessage");

    public void Edit(string client)
    {
        Row(client).FindElement(By.CssSelector("[data-edit-appointment]")).Click();
        TestDelay.Wait();
    }

    public void Delete(string client, bool confirm)
    {
        Row(client).FindElement(By.CssSelector("[data-delete-appointment]")).Click();
        TestDelay.Wait();
        if (confirm) driver.SwitchTo().Alert().Accept();
        else driver.SwitchTo().Alert().Dismiss();
        TestDelay.Wait();
    }

    public string NotesValue => driver.FindElement(By.Id("appointmentNotes")).GetDomProperty("value");

    public void SearchClient(string query)
    {
        driver.FindElement(By.CssSelector("[data-section='clients']")).Click();
        TestDelay.Wait();
        Set(By.Id("clientSearch"), query);
    }

    public bool ClientCardExists(string text) => driver.FindElements(By.CssSelector("#clientGrid .client-card"))
        .Any(card => card.GetDomProperty("textContent").Contains(text, StringComparison.OrdinalIgnoreCase));

    public bool NoClientResults => driver.FindElement(By.Id("clientGrid"))
        .GetDomProperty("textContent").Contains("Sin resultados");

    private IWebElement Row(string client) => new WebDriverWait(driver, TimeSpan.FromSeconds(3))
        .Until(d => d.FindElement(RowByClient(client)));

    private static By RowByClient(string client) => By.XPath(
        $"//div[contains(@class,'appointment-row')][.//strong[normalize-space()={XPathLiteral(client)}]]");

    private void Set(By by, string value)
    {
        var element = driver.FindElement(by);
        element.Clear();
        element.SendKeys(value);
        TestDelay.Wait();
    }

    private void SetDomValue(By by, string value)
    {
        var element = driver.FindElement(by);
        ((IJavaScriptExecutor)driver).ExecuteScript(
            "arguments[0].value = arguments[1]; arguments[0].dispatchEvent(new Event('change', { bubbles: true }));",
            element,
            value);
        TestDelay.Wait();
    }

    private static string XPathLiteral(string value)
    {
        if (value.Contains('\'')) throw new ArgumentException("El dato de prueba no puede contener apóstrofes.", nameof(value));
        return $"'{value}'";
    }
}
