namespace SeleniumTests.Infrastructure;

internal static class TestDelay
{
    private const int DefaultMilliseconds = 600;

    public static void Wait()
    {
        var configuredValue = Environment.GetEnvironmentVariable("SELENIUM_DELAY_MS");
        var milliseconds = int.TryParse(configuredValue, out var value) && value >= 0
            ? value
            : DefaultMilliseconds;

        Thread.Sleep(milliseconds);
    }
}
