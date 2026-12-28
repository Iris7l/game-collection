using System;
using System.IO;
using System.Reflection;
using System.Runtime.Loader;
namespace Rts.Tools;
/// Loads a module and its neighbours. Rts.Core and Rts.Tools resolve to the copies already loaded, so interface identities match.
public static class PluginLoader {
    static readonly System.Collections.Generic.HashSet<string> dirs = new();
    public static Assembly Load(string dll) {
        dll = Path.GetFullPath(dll); string dir = Path.GetDirectoryName(dll);
        if (dirs.Add(dir)) AssemblyLoadContext.Default.Resolving += (ctx, name) => {
            foreach (var a in ctx.Assemblies) if (a.GetName().Name == name.Name) return a;
            string f = Path.Combine(dir, name.Name + ".dll"); return File.Exists(f) ? ctx.LoadFromAssemblyPath(f) : null;
        };
        return AssemblyLoadContext.Default.LoadFromAssemblyPath(dll);
    }
}
