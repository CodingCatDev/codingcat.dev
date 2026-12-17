import React from "react";
import { Composition } from "remotion";
import { BenchmarkBarRace } from "./compositions/BenchmarkBarRace";
import { CleoShortIsometricStack } from "./compositions/CleoShortIsometricStack";
import { MagicMoveCodeDiff } from "./compositions/MagicMoveCodeDiff";
import { PaperEvolutionTimeline } from "./compositions/PaperEvolutionTimeline";

export const Brand2027Root: React.FC = () => {
	return (
		<>
			<Composition
				id="CleoShortIsometricStack"
				component={CleoShortIsometricStack}
				durationInFrames={180}
				fps={30}
				width={1080}
				height={1920}
			/>
			<Composition
				id="PaperEvolutionTimeline"
				component={PaperEvolutionTimeline}
				durationInFrames={180}
				fps={30}
				width={1920}
				height={1080}
			/>
			<Composition
				id="MagicMoveCodeDiff"
				component={MagicMoveCodeDiff}
				durationInFrames={180}
				fps={30}
				width={1920}
				height={1080}
			/>
			<Composition
				id="BenchmarkBarRace"
				component={BenchmarkBarRace}
				durationInFrames={180}
				fps={30}
				width={1920}
				height={1080}
			/>
		</>
	);
};
