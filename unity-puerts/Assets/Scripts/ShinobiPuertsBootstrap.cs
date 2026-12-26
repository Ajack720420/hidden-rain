using System;
using System.IO;
using UnityEngine;
#if PUERTS
using Puerts;
#endif

namespace ShinobiKit.UnityPuerts
{
    /// <summary>
    /// Boots Tencent Puerts inside Unity and binds ShinobiGlbRuntimeBridge so TypeScript
    /// can spawn any village, clan HQ, interior, weapon, or starter layout 1:1 in Unity.
    /// Add 'PUERTS' to Project Settings -> Player -> Scripting Define Symbols after installing Puerts.
    /// </summary>
    [RequireComponent(typeof(ShinobiGlbRuntimeBridge))]
    public class ShinobiPuertsBootstrap : MonoBehaviour
    {
        [Tooltip("Starter layout ID from shinobi_master_manifest.json to spawn automatically on Start().")]
        public string defaultLayoutId = "konohaGreatClansQuarter";

        [Tooltip("Puerts ES module entry point inside Assets/Resources/Puerts/ or StreamingAssets/ShinobiKit/puerts/")]
        public string entryModule = "shinobiMain.mjs";

        private ShinobiGlbRuntimeBridge _bridge;
#if PUERTS
        private JsEnv _jsEnv;
#endif

        private void Awake()
        {
            _bridge = GetComponent<ShinobiGlbRuntimeBridge>();
        }

        private void Start()
        {
#if PUERTS
            string puertsDir = Path.Combine(_bridge.GetKitRootPath(), "puerts");
            _jsEnv = new JsEnv(new DefaultLoader(puertsDir));
            var initFn = _jsEnv.ExecuteModule<Action<ShinobiGlbRuntimeBridge, string>>(entryModule, "bootstrapShinobiKit");
            initFn?.Invoke(_bridge, defaultLayoutId);
#else
            Debug.Log(
                "[ShinobiPuertsBootstrap] Ready! Install Tencent Puerts (com.tencent.puerts.core), " +
                "add 'PUERTS' to Scripting Define Symbols, and compile unity-puerts/ts/ via 'npm run build'.");
#endif
        }

        private void Update()
        {
#if PUERTS
            _jsEnv?.Tick();
#endif
        }

        private void OnDestroy()
        {
#if PUERTS
            _jsEnv?.Dispose();
            _jsEnv = null;
#endif
        }
    }
}
