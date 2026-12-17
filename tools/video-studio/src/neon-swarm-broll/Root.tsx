import React from "react";
import { Composition } from "remotion";
import { SwarmArchitectureScene } from "./SwarmArchitectureScene";
import { SharedMessageBoardScene } from "./SharedMessageBoardScene";
import { SwarmCostBreakdownScene } from "./SwarmCostBreakdownScene";

export const NeonSwarmBrollRoot: React.FC = () => {
	return (
		<>
			<Composition
				id="SwarmArchitectureScene"
				component={SwarmArchitectureScene}
				durationInFrames={360}
				fps={30}
				width={1920}
				height={1080}
			/>
			<Composition
				id="SharedMessageBoardScene"
				component={SharedMessageBoardScene}
				durationInFrames={300}
				fps={30}
				width={1920}
				height={1080}
			/>
			<Composition
				id="SwarmCostBreakdownScene"
				component={SwarmCostBreakdownScene}
				durationInFrames={300}
				fps={30}
				width={1920}
				height={1080}
			/>
		</>
	);
};
