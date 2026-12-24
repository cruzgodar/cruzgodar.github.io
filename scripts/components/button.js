import {
	AppletInputControl
} from "./appletControl.js";

const toggleAnimationTime = 200;

export class Button extends AppletInputControl
{
	canExpand = false;
	bounceOnTouch = true;

	constructor({
		element,
		name,
		onInput = () => {},
	}) {
		super({
			element,
			name,
			appletControlElement: element,
			onInput,
		});


		this.appletControlElement.addEventListener("click", () =>
		{
			this.onInput();
		});
	}
}