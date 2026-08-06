import heat from "./videos/heat.mp4";
import pendulum from "./videos/pendulum.mp4";
import wallSlides from "./videos/wall-slides.mp4";
import externalRotation from "./videos/external-rotation.mp4";
import towel from "./videos/towel.mp4";
import crossBody from "./videos/cross-body.mp4";

export const videoMap: Record<string, string> = {
  heat,
  pendulum,
  "wall-slides": wallSlides,
  "external-rotation": externalRotation,
  towel,
  "cross-body": crossBody,
};