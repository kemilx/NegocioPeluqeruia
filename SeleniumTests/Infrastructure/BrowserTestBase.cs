using AventStack.ExtentReports;
using OpenQA.Selenium;
using OpenQA.Selenium.Chrome;

namespace SeleniumTests.Infrastructure;

[NonParallelizable]
public abstract class BrowserTestBase
{
    protected IWebDriver Driver { get; private set; } = null!;
    protected virtual bool LoginBeforeTest => true;
    private ExtentTest? _extentTest;

    [SetUp]
    public void OpenBrowser()
    {
        var options = new ChromeOptions();
        options.AddArgument("--headless=new");
        options.AddArgument("--window-size=1440,1100");
        options.AddArgument("--disable-search-engine-choice-screen");
        options.AddArgument("--no-sandbox");
        Driver = new ChromeDriver(options);
        Driver.Manage().Timeouts().ImplicitWait = TimeSpan.FromSeconds(2);
        Driver.Navigate().GoToUrl("http://127.0.0.1:4173");
        ((IJavaScriptExecutor)Driver).ExecuteScript("localStorage.clear(); sessionStorage.clear();");
        Driver.Navigate().Refresh();

        _extentTest = ReportManager.Report.CreateTest(TestContext.CurrentContext.Test.Name);
        foreach (var category in TestContext.CurrentContext.Test.Properties["Category"])
        {
            _extentTest.AssignCategory(category?.ToString() ?? "Sin categoría");
        }

        if (LoginBeforeTest)
        {
            new Pages.LoginPage(Driver).Login("admin", "Navaja2026");
        }
    }

    [TearDown]
    public void CloseBrowser()
    {
        try
        {
            var screenshotPath = CaptureScreenshot();
            var status = TestContext.CurrentContext.Result.Outcome.Status;
            var message = TestContext.CurrentContext.Result.Message ?? "";
            var reportImagePath = Path.GetRelativePath(RepositoryPaths.Artifacts, screenshotPath)
                .Replace('\\', '/');
            var media = MediaEntityBuilder.CreateScreenCaptureFromPath(reportImagePath).Build();

            if (status == NUnit.Framework.Interfaces.TestStatus.Passed)
                _extentTest?.Pass("Escenario completado correctamente.", media);
            else if (status == NUnit.Framework.Interfaces.TestStatus.Skipped)
                _extentTest?.Skip(message, media);
            else
                _extentTest?.Fail(message, media);
        }
        finally
        {
            Driver?.Quit();
            Driver?.Dispose();
            ReportManager.Flush();
        }
    }

    private string CaptureScreenshot()
    {
        var invalid = Path.GetInvalidFileNameChars();
        var safeName = new string(TestContext.CurrentContext.Test.Name
            .Select(character => invalid.Contains(character) ? '_' : character)
            .ToArray());
        var path = Path.Combine(RepositoryPaths.Screenshots, $"{safeName}.png");
        ((ITakesScreenshot)Driver).GetScreenshot().SaveAsFile(path);
        TestContext.AddTestAttachment(path, "Captura automática del escenario");
        return path;
    }
}
