// WebGPU finish for the shared Memorial and pool geometry.
export async function enablePoolGPU(source, canvas) {
  const adapter = await navigator.gpu?.requestAdapter({powerPreference: 'low-power'});
  if (!adapter) return;
  const device = await adapter.requestDevice();
  const context = canvas.getContext('webgpu');
  if (!context) { device.destroy(); return; }
  const format = navigator.gpu.getPreferredCanvasFormat();
  const shader = device.createShaderModule({code: `
    @group(0) @binding(0) var frame: texture_2d<f32>;
    @group(0) @binding(1) var linearSampler: sampler;
    struct Vertex {
      @builtin(position) position: vec4f,
      @location(0) uv: vec2f,
    }
    @vertex fn vertex(@builtin(vertex_index) i: u32) -> Vertex {
      let corners = array<vec2f, 3>(vec2f(-1., -1.), vec2f(3., -1.), vec2f(-1., 3.));
      let p = corners[i];
      return Vertex(vec4f(p, 0., 1.), vec2f(p.x * .5 + .5, .5 - p.y * .5));
    }
    fn luminance(color: vec3f) -> f32 {
      return dot(color, vec3f(.2126, .7152, .0722));
    }
    @fragment fn fragment(in: Vertex) -> @location(0) vec4f {
      let base = textureSample(frame, linearSampler, in.uv).rgb;
      let pixel = 1. / vec2f(textureDimensions(frame));
      let directions = array<vec2f, 4>(vec2f(1.,0.), vec2f(-1.,0.), vec2f(0.,1.), vec2f(0.,-1.));
      var neighborhood = vec3f(0.);
      var bloom = vec3f(0.);
      for (var j = 0; j < 4; j++) {
        let axis = directions[j];
        neighborhood += textureSample(frame, linearSampler, in.uv + axis * pixel * 1.6).rgb * .25;
        let nearLight = textureSample(frame, linearSampler, in.uv + axis * pixel * 7.).rgb;
        let farLight = textureSample(frame, linearSampler, in.uv + axis * pixel * 23.).rgb;
        bloom += nearLight * smoothstep(.56, .92, luminance(nearLight)) * .14;
        bloom += farLight * smoothstep(.61, .95, luminance(farLight)) * .075;
      }
      let stoneAndRipples = base + clamp((base - neighborhood) * .18, vec3f(-.018), vec3f(.018));
      let glow = bloom * vec3f(.105, .081, .062);
      let grain = (fract(52.9829189 * fract(dot(in.position.xy, vec2f(.06711056, .00583715)))) - .5) / 255.;
      return vec4f(stoneAndRipples + glow + vec3f(grain), 1.);
    }
  `});
  const pipeline = await device.createRenderPipelineAsync({
    layout: 'auto',
    vertex: {module: shader, entryPoint: 'vertex'},
    fragment: {module: shader, entryPoint: 'fragment', targets: [{format}]}
  });
  const sampler = device.createSampler({magFilter: 'linear', minFilter: 'linear'});
  let frame, bindGroup;
  function stop() {
    source.removeEventListener('poolframe', draw);
    canvas.hidden = true;
    delete source.dataset.graphics;
    device.destroy();
  }
  function draw() {
    try {
      if (!frame || canvas.width !== source.width || canvas.height !== source.height) {
        canvas.width = source.width;
        canvas.height = source.height;
        context.configure({device, format, alphaMode: 'opaque'});
        frame?.destroy();
        frame = device.createTexture({
          size: [canvas.width, canvas.height], format: 'rgba8unorm',
          usage: GPUTextureUsage.COPY_DST | GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.RENDER_ATTACHMENT
        });
        bindGroup = device.createBindGroup({
          layout: pipeline.getBindGroupLayout(0),
          entries: [{binding: 0, resource: frame.createView()}, {binding: 1, resource: sampler}]
        });
      }
      device.queue.copyExternalImageToTexture({source, flipY: false}, {texture: frame}, [canvas.width, canvas.height]);
      const encoder = device.createCommandEncoder();
      const pass = encoder.beginRenderPass({colorAttachments: [{
        view: context.getCurrentTexture().createView(), loadOp: 'clear', storeOp: 'store'
      }]});
      pass.setPipeline(pipeline);
      pass.setBindGroup(0, bindGroup);
      pass.draw(3);
      pass.end();
      device.queue.submit([encoder.finish()]);
      canvas.hidden = false;
      source.dataset.graphics = 'webgpu';
    } catch {
      stop();
    }
  }
  device.addEventListener('uncapturederror', stop, {once: true});
  device.lost.then(stop);
  source.addEventListener('poolframe', draw);
  draw();
}
