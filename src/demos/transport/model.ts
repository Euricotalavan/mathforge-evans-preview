/**
 * Exact 1D transport on the whole real line: u_t + b u_x = 0 with
 * constant b and no source/diffusion. Coordinates and concentrations
 * are dimensionless. A plot's visible x range is not a boundary.
 */
export type Profile = 'smooth' | 'step';

/** Position at time t of the parcel starting at foot. */
export function characteristic(foot: number, b: number, t: number): number {
  return foot + b * t;
}

/** u(x,t)=g(x-bt); the closed interval is our representative at the jumps. */
export function concentration(profile: Profile, x: number, b: number, t: number): number {
  if (profile === 'step') {
    // Compare with the same mapped edges as the drawing, including at decimal times.
    return x >= characteristic(-1, b, t) && x <= characteristic(1, b, t) ? 1 : 0;
  }
  const foot = x - b * t;
  return Math.exp(-foot * foot);
}

/** The observers share an origin, but only the boat follows that origin's parcel. */
export function sample(profile: Profile, b: number, t: number) {
  const at = (x: number) => ({x, c: concentration(profile, x, b, t)});
  return {shore: at(0), boat: at(characteristic(0, b, t))};
}
