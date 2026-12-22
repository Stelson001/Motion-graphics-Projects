// A restrained cinematic finish. Put <Look /> last inside the scene. Everything here renders the same on every run.
import React from "react";
import { EffectComposer, N8AO, Bloom, Noise, Vignette, ToneMapping } from "@react-three/postprocessing";
import { BlendFunction, ToneMappingMode } from "postprocessing";

export function Look({ bloom = .9, ao = 2.5, grain = .16, vignette = .45 }) {
  return (
    <EffectComposer multisampling={4}>
      <N8AO aoRadius={.8} intensity={ao} distanceFalloff={1} />                                   {/* soft contact shadows */}
      <Bloom mipmapBlur intensity={bloom} luminanceThreshold={1} luminanceSmoothing={.1} />       {/* only emissive > 1 glows */}
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />                                          {/* the composer turns the renderer's off */}
      <Vignette darkness={vignette} offset={.3} />
      <Noise opacity={grain} blendFunction={BlendFunction.SOFT_LIGHT} />
    </EffectComposer>
  );
}
