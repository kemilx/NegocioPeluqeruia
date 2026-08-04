using System.Diagnostics;
using SeleniumTests.Infrastructure;

namespace SeleniumTests;

[SetUpFixture]
public sealed class AssemblyHooks
{
    private Process? _server;

    [OneTimeSetUp]
    public async Task StartApplication()
    {
        Directory.CreateDirectory(RepositoryPaths.Screenshots);
        if (await IsApplicationReady()) return;

        _server = Process.Start(new ProcessStartInfo
        {
            FileName = "node",
            Arguments = "server.js",
            WorkingDirectory = RepositoryPaths.Root,
            UseShellExecute = false,
            CreateNoWindow = true,
            RedirectStandardOutput = true,
            RedirectStandardError = true
        });

        for (var attempt = 0; attempt < 30; attempt++)
        {
            if (await IsApplicationReady()) return;
            await Task.Delay(250);
        }

        throw new InvalidOperationException("La aplicación no inició en http://127.0.0.1:4173.");
    }

    [OneTimeTearDown]
    public void Finish()
    {
        ReportManager.Flush();
        if (_server is { HasExited: false })
        {
            _server.Kill(entireProcessTree: true);
            _server.WaitForExit(3000);
        }
        _server?.Dispose();
    }

    private static async Task<bool> IsApplicationReady()
    {
        try
        {
            using var client = new HttpClient { Timeout = TimeSpan.FromMilliseconds(500) };
            return (await client.GetAsync("http://127.0.0.1:4173")).IsSuccessStatusCode;
        }
        catch
        {
            return false;
        }
    }
}
