using OpenQA.Selenium;

namespace SeleniumTests.Pages;

internal sealed class LoginPage(IWebDriver driver)
{
    private IWebElement Username => driver.FindElement(By.Id("loginUsername"));
    private IWebElement Password => driver.FindElement(By.Id("loginPassword"));

    public string Error => driver.FindElement(By.Id("loginError")).Text;
    public bool DashboardVisible => driver.FindElement(By.Id("appShell")).Displayed;
    public int UsernameLength => Username.GetDomProperty("value").Length;

    public void Login(string username, string password)
    {
        Username.Clear();
        Username.SendKeys(username);
        Password.Clear();
        Password.SendKeys(password);
        driver.FindElement(By.Id("loginButton")).Click();
    }
}
