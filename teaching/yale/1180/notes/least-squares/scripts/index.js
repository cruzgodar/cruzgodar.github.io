import {
	createDesmosGraphs, desmosColors
} from "/scripts/src/desmos.js";
import { raw } from "/scripts/src/main.js";

export default function()
{
	createDesmosGraphs({
		pointToPlane:
		{
			use3d: true,

			options: {
				worldRotation3D: [0.46, 0.88, 0.14, -0.84, 0.48, -0.26, -0.29, 0, 0.96]
			},
			
			bounds: { xmin: -10, xmax: 10, ymin: -10, ymax: 10, zmin: -10, zmax: 10 },

			expressions:
			[
				{ latex: raw`5x + 2y - 3z = 0`, color: desmosColors.purple },
				{ latex: raw`(-2, -2, 8)`, color: desmosColors.blue },
				{ latex: raw`(-2, -2, 8) + t(5, 2, -3)`, color: desmosColors.red, parametricDomain: { min: -5, max: 5 }, secret: true },

				{ latex: raw`(3, 0, 5)`, color: desmosColors.orange, hidden: true },
			]
		},

		bestFitLine:
		{
			bounds: { xmin: -2.5, xmax: 3.5, ymin: -1, ymax: 5 },

			expressions:
			[
				{ latex: raw`(1, 2), (1, 4), (0, 0), (0, 1)`, color: desmosColors.purple, pointSize: 15 },
				
				{ latex: raw`y = 2.5x + 0.5`, color: desmosColors.blue },
			]
		}
	});
}