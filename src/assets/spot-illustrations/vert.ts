/** The one vertex shader every spot illustration links with. Its own file so warming a
 *  shader links exactly the program the drawing will. */
export const VERT = `
attribute vec2 a_pos;
void main(){ gl_Position = vec4(a_pos, 0.0, 1.0); }
`;
