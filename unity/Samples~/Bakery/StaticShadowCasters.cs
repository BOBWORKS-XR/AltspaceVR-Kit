#if BAKERY_INCLUDED
using System.Linq;
using UnityEditor;
using UnityEditor.Build;
using UnityEditor.Build.Reporting;
using UnityEditor.SceneManagement;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.SceneManagement;

namespace AltspaceVRKit.BakedShadows
{
    // Bakery bakes shadows only from casting renderers, so static scenery casts during a bake and leaves the realtime map to movers
    [InitializeOnLoad]
    public static class StaticShadowCasters
    {
        static StaticShadowCasters()
        {
            ftRenderLightmap.OnPreFullRender += (sender, args) => Set(ShadowCastingMode.On);
            ftRenderLightmap.OnFinishedFullRender += (sender, args) => Set(ShadowCastingMode.Off);
        }

        [MenuItem("Tools/Static Shadows Off")]
        public static void Off()
        {
            Set(ShadowCastingMode.Off);
        }

        static void Set(ShadowCastingMode mode)
        {
            var changed = 0;
            foreach (var renderer in Object.FindObjectsByType<MeshRenderer>(FindObjectsInactive.Include, FindObjectsSortMode.None))
            {
                if (!GameObjectUtility.AreStaticEditorFlagsSet(renderer.gameObject, StaticEditorFlags.ContributeGI)) continue;
                if (renderer.shadowCastingMode == mode) continue;
                renderer.shadowCastingMode = mode;
                EditorUtility.SetDirty(renderer);
                changed++;
            }
            if (changed == 0) return;
            EditorSceneManager.MarkAllScenesDirty();
            if (mode == ShadowCastingMode.Off) EditorSceneManager.SaveOpenScenes();
            Debug.Log($"Static shadow casters: {changed} static renderers set to cast {mode}.");
        }
    }

    // a static renderer's shadow is the bake's alone, so a build never ships one casting in realtime, whatever a bake left behind
    public sealed class StaticShadowBuildGuard : IProcessSceneWithReport
    {
        public int callbackOrder => -1;

        public void OnProcessScene(Scene scene, BuildReport report)
        {
            if (EditorApplication.isPlayingOrWillChangePlaymode) return;
            var casting = scene.GetRootGameObjects().SelectMany(root => root.GetComponentsInChildren<MeshRenderer>(true))
                .Where(renderer => GameObjectUtility.AreStaticEditorFlagsSet(renderer.gameObject, StaticEditorFlags.ContributeGI) && renderer.shadowCastingMode != ShadowCastingMode.Off)
                .ToArray();
            if (casting.Length == 0) return;
            foreach (var renderer in casting) renderer.shadowCastingMode = ShadowCastingMode.Off;
            Debug.LogWarning($"Static shadow guard: {casting.Length} static renderer(s) in {scene.name} were casting realtime shadows (first: " +
                             $"{string.Join(", ", casting.Take(5).Select(renderer => renderer.name))}); this build ships them off. The last bake didn't " +
                             "switch casting back off, so run Tools > Static Shadows Off to make the editor match.");
        }
    }
}
#endif
