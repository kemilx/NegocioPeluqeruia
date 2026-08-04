namespace SeleniumTests.Infrastructure;

internal static class RepositoryPaths
{
    public static string Root { get; } = FindRoot();
    public static string Artifacts => Path.Combine(Root, "SeleniumTests", "artifacts");
    public static string Screenshots => Path.Combine(Artifacts, "screenshots");

    private static string FindRoot()
    {
        var directory = new DirectoryInfo(TestContext.CurrentContext.TestDirectory);
        while (directory is not null)
        {
            if (File.Exists(Path.Combine(directory.FullName, "package.json")) &&
                File.Exists(Path.Combine(directory.FullName, "index.html")))
            {
                return directory.FullName;
            }
            directory = directory.Parent;
        }

        throw new DirectoryNotFoundException("No se encontró la raíz de Peluqueria-Vape-Demo.");
    }
}
