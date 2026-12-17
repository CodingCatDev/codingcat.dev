"use client";

import { Badge, Box, Card, Flex, Stack, Text } from "@sanity/ui";
import { useEffect, useState } from "react";
import { useClient } from "sanity";

interface AssetInfo {
	url?: string;
	dimensions?: {
		width?: number;
		height?: number;
		aspectRatio?: number;
	};
}

interface ImageFieldValue {
	asset?: { _ref?: string };
	hotspot?: { x?: number; y?: number };
}

export function SocialCoverPreviewInput(props: any) {
	const client = useClient({ apiVersion: "2025-09-30" });
	const value = props.value as ImageFieldValue | undefined;
	const assetRef = value?.asset?._ref;
	const [assetInfo, setAssetInfo] = useState<AssetInfo | null>(null);

	useEffect(() => {
		let cancelled = false;
		if (!assetRef) {
			setAssetInfo(null);
			return;
		}
		client
			.fetch<AssetInfo | null>(
				`*[_id == $id][0]{ url, "dimensions": metadata.dimensions }`,
				{ id: assetRef },
			)
			.then((data) => {
				if (!cancelled) {
					setAssetInfo(data);
				}
			})
			.catch(() => {
				if (!cancelled) {
					setAssetInfo(null);
				}
			});
		return () => {
			cancelled = true;
		};
	}, [assetRef, client]);

	const width = assetInfo?.dimensions?.width;
	const height = assetInfo?.dimensions?.height;
	const ratio =
		width && height && height > 0 ? width / height : assetInfo?.dimensions?.aspectRatio;

	const isTooSmall = Boolean(width && height && (width < 1280 || height < 720));
	const isOffRatio = Boolean(ratio && (ratio < 1.5 || ratio > 1.95));
	const isFullMaster = Boolean(width && height && width >= 1920 && height >= 1080);

	const tone: "positive" | "caution" | "critical" =
		isTooSmall || isOffRatio
			? "critical"
			: isFullMaster
				? "positive"
				: "caution";

	const badgeText = !width || !height
		? "Checking resolution"
		: isTooSmall
			? `${width}x${height} (Min 1280x720 required)`
			: isOffRatio
				? `${width}x${height} (Use 16:9 or 1.91:1 framing)`
				: isFullMaster
					? `${width}x${height} Ready`
					: `${width}x${height} OK (1920x1080 recommended)`;

	const hotspotX =
		typeof value?.hotspot?.x === "number"
			? `${Math.round(value.hotspot.x * 100)}%`
			: "50%";
	const hotspotY =
		typeof value?.hotspot?.y === "number"
			? `${Math.round(value.hotspot.y * 100)}%`
			: "50%";
	const objectPosition = `${hotspotX} ${hotspotY}`;

	return (
		<Stack gap={3}>
			{props.renderDefault(props)}
			{assetInfo?.url && (
				<Card padding={3} radius={2} shadow={1} tone="transparent" border>
					<Stack gap={3}>
						<Flex align="center" justify="space-between" wrap="wrap" gap={2}>
							<Text size={1} weight="semibold">
								2027 Social &amp; YouTube Crop Preview (Layered Kit)
							</Text>
							<Badge tone={tone} fontSize={1}>
								{badgeText}
							</Badge>
						</Flex>

						<Flex gap={4} wrap="wrap" align="flex-start">
							<Stack gap={2} style={{ width: 240 }}>
								<Text size={0} muted>
									X / LinkedIn / Discord (1200x630 crop)
								</Text>
								<Box
									style={{
										width: "240px",
										aspectRatio: "1200 / 630",
										overflow: "hidden",
										borderRadius: "8px",
										border: "2px solid #2A1155",
										background: "#FAF9FC",
									}}
								>
									<img
										src={`${assetInfo.url}?w=640&auto=format`}
										alt="1200x630 social crop preview"
										style={{
											width: "100%",
											height: "100%",
											objectFit: "cover",
											objectPosition,
											display: "block",
										}}
									/>
								</Box>
							</Stack>

							<Stack gap={2} style={{ width: 160 }}>
								<Text size={0} muted>
									YouTube Mobile (160px + timestamp)
								</Text>
								<Box
									style={{
										position: "relative",
										width: "160px",
										aspectRatio: "16 / 9",
										overflow: "hidden",
										borderRadius: "6px",
										border: "2px solid #2A1155",
										background: "#1D1528",
									}}
								>
									<img
										src={`${assetInfo.url}?w=360&auto=format`}
										alt="YouTube mobile thumbnail preview"
										style={{
											width: "100%",
											height: "100%",
											objectFit: "cover",
											objectPosition,
											display: "block",
										}}
									/>
									<Box
										style={{
											position: "absolute",
											right: "4px",
											bottom: "4px",
											background: "rgba(0, 0, 0, 0.85)",
											color: "#FFFFFF",
											fontSize: "9px",
											fontWeight: 700,
											padding: "1px 4px",
											borderRadius: "3px",
											fontFamily: "monospace",
										}}
									>
										12:34
									</Box>
								</Box>
							</Stack>
						</Flex>
					</Stack>
				</Card>
			)}
		</Stack>
	);
}
