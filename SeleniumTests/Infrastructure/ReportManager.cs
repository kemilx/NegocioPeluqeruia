using AventStack.ExtentReports;
using AventStack.ExtentReports.Reporter;

namespace SeleniumTests.Infrastructure;

internal static class ReportManager
{
    private static readonly object Sync = new();
    private static ExtentReports? _report;

    public static ExtentReports Report
    {
        get
        {
            lock (Sync)
            {
                if (_report is not null) return _report;

                Directory.CreateDirectory(RepositoryPaths.Artifacts);
                var reporter = new ExtentSparkReporter(Path.Combine(RepositoryPaths.Artifacts, "reporte.html"));
                reporter.Config.DocumentTitle = "Pruebas automatizadas - Navaja & Nube";
                reporter.Config.ReportName = "Resultados Selenium / NUnit";

                _report = new ExtentReports();
                _report.AttachReporter(reporter);
                _report.AddSystemInfo("Aplicación", "Navaja & Nube");
                _report.AddSystemInfo("Tecnología", "C# + Selenium + NUnit");
                return _report;
            }
        }
    }

    public static void Flush()
    {
        lock (Sync)
        {
            _report?.Flush();
        }
    }
}
