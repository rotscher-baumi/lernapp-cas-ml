/* English texts for the module "cv" (Image Processing). Fields replace the German ones when the language is EN. */
LernApp.translate('cv', {
  nav: `Image Processing`,
  title: `Image Processing`,
  kicker: `Module 3 · Computer Vision · Fri 20.11.`,
  summary: `Image formation, pixels and channels (RGB, alpha, dtype, HWC/CHW, file formats), denoising, deblurring, super-resolution`,
  html: `  <p>The <a href="#cnn">CNN</a> chapter showed how a network <i>classifies</i> images: one image in, one label out. Computer vision is broader. This chapter is about the image itself: how it is formed, what it contains and how a degraded image is recovered (<b>restoration</b>: image in, image out). How a network finds <i>what is where</i> in the image is the topic of the chapter <a href="#det">Object Detection &amp; Segmentation</a>. The building blocks stay those of the CNN chapter: filters, feature maps, pooling, backpropagation.</p>
  <p class="note">The demos compute in the browser with small sample images. The course notebooks (image basics, denoising, deblurring, super-resolution) run in Jupyter or Colab.</p>

  <h3 id="cv-ablauf">The whole workflow at a glance</h3>
  <p>The workflow is the same as for the <a href="#cnn-ablauf">CNN</a>. What changes are the task (step 1), the model (2), the loss (3) and the metric in validation (8).</p>
  <p class="hint">Click a step in the figure: the explanation opens below it, with links to the matching places in the chapter.</p>
  <figure class="fig ab-fig" id="cvFlowFig">
    <div class="ab-scroll">
    <svg viewBox="0 0 680 650" role="img" aria-label="Workflow of a restoration project: fix the task and image pairs, choose the model, set loss and optimizer, then the training loop of forward pass, loss, backpropagation and update, then validation with PSNR and SSIM and finally one test">
      ${LernApp.nnFlow({
        id: 'cv',
        aria: 'Step %: open explanation',
        steps: [
          ['Image pairs and task', 'denoising, deblurring, SR'],
          ['Choose the model', 'U-Net, SwinIR, Restormer'],
          ['Loss and optimizer', 'L1, perceptual, GAN'],
          ['Forward pass', 'restored image'],
          ['Compute the loss', 'distance to the clean image'],
          ['Backpropagation', 'gradients for all filters'],
          ['Update parameters', 'w ← w − α · ∂L/∂w'],
          ['Check validation', 'PSNR, SSIM, look at images'],
          ['Test once', 'test set, also foreign cameras'],
        ],
        loopA: ['per mini-batch,', 'many epochs'],
        loopB: ['Tuning:', 'model, loss,', 'augmentation'],
      })}
    </svg>
    </div>
    <div class="ab-detail" role="region" aria-live="polite" hidden>
      <div class="ab-dh"><b></b><button type="button" class="ab-x" aria-label="Close">✕</button></div>
      <div class="ab-db"></div>
      <div class="ab-dl"></div>
    </div>
    <figcaption>Steps 4 to 7 (orange dashed, inner) run for every mini-batch. The outer loop is tuning on validation. The test set (orange) is not used for choosing.</figcaption>
  </figure>

  <h3 id="cv-bild">1 · How an image is formed (and why it is never perfect)</h3>
  <p>Light passes through the optics, hits the sensor, is amplified and digitised (light → electrons → voltage → numbers). Every stage degrades the image a little. A simplified model describes this:</p>
  <pre><code>I(x, y) = f(x, y) ⊛ h(x, y) + n(x, y)</code></pre>
  <ul>
    <li><b>f</b> is the ideal image we would like to have.</li>
    <li><b>h</b> is the <b>PSF</b> (point spread function): how the optics smear a point. <code>⊛</code> is convolution, the same operation as a filter. Motion, wrong focus or a shaky hand create <b>blur</b>.</li>
    <li><b>n</b> is <b>noise</b> (sensor, electronics, low light).</li>
    <li><b>I</b> is what we actually capture.</li>
  </ul>
  <p>In the computer an image is a table of numbers; <a href="#cv-pixel">section 2</a> shows exactly what it looks like.</p>
  <p>The three restoration tasks each undo one part: <b>denoising</b> removes n, <b>deblurring</b> undoes the convolution with h, <b>super-resolution</b> reconstructs details lost when shrinking (aliasing). All three are <i>ill-posed</i>: many possible f fit one I. So you need prior knowledge of «what real images look like», classically as filter rules, today learned from data.</p>
  <div class="demo" id="rcvDemo">
    <div class="tag">Demo</div><h4>Degrade an image and repair it with a filter</h4>
    <p class="hint">Degrade the 16 × 16 test image with blur and noise, then choose a restoration filter. PSNR (in dB, higher is better) measures the distance to the original. Try «Salt and pepper» with the median filter.</p>
    <div class="ctl"><label for="rcvB">Blur (passes)</label><input type="range" id="rcvB" min="0" max="3" step="1" value="0"><output id="rcvBO"></output></div>
    <div class="ctl"><label for="rcvS">Noise strength</label><input type="range" id="rcvS" min="0" max="0.5" step="0.05" value="0.15"><output id="rcvSO"></output></div>
    <div class="btnrow" id="rcvKind" role="group" aria-label="Noise type"><button data-v="gauss" class="pri" aria-pressed="true">Gaussian noise</button><button data-v="sp" aria-pressed="false">Salt and pepper</button></div>
    <div class="btnrow" id="rcvFix" role="group" aria-label="Restoration filter"><button data-v="none" class="pri" aria-pressed="true">No filter</button><button data-v="mean" aria-pressed="false">Mean 3×3</button><button data-v="median" aria-pressed="false">Median 3×3</button></div>
    <svg class="plot" id="rcvSvg" viewBox="0 0 590 210" style="max-width:640px" role="img" aria-label="Original image, degraded capture and restored image with PSNR"></svg>
    <p class="hint" id="rcvMsg"></p>
  </div>
  <div class="merk"><b>Key point</b><p>Capture = original, smeared, plus noise. Every filter trades something for something: the mean filter smooths noise but blurs edges. The median filter is better with outliers (salt and pepper) because a single extreme pixel does not move the median.</p></div>

  <h3 id="cv-pixel">2 · What is inside an image: pixels, channels, memory</h3>
  <p>To the computer an image is an array of shape <code>(H, W, C)</code>: H rows, W columns and C channels per pixel. The origin (0, 0) is at the <b>top left</b>, and indexing is row first: <code>img[y, x]</code>. One pixel of a colour photo is three numbers from 0 to 255.</p>
  <div class="demo" id="pxDemo">
    <div class="tag">Demo</div><h4>Pixel inspector</h4>
    <p class="hint">Move the mouse over the image or tap it. The magnifier shows 9 × 9 pixels, the centre is the selected pixel. Next to it are its values in the usual notations.</p>
    <div class="px-stage">
      <div>
        <canvas class="px-scene" id="pxScene" width="160" height="100" aria-label="Sample image: landscape with house, lake and sun, 160 × 100 pixels"></canvas>
        <div class="px-axis"><span>(0, 0) top left</span><span>x → W = 160</span></div>
        <div class="px-axis"><span>y ↓ H = 100</span><span>img.shape = (100, 160, 3)</span></div>
      </div>
      <div>
        <canvas class="px-lens" id="pxLens" width="198" height="198" aria-label="Magnified 9 × 9 pixels around the selected pixel"></canvas>
        <dl class="px-read" id="pxRead"></dl>
      </div>
    </div>
  </div>

  <h4>Channels: a colour image is three greyscale images stacked</h4>
  <p>Each channel is its own H × W matrix. Bright means «a lot of this component». The red roof is bright in the R channel and almost black in the B channel, the lake the other way round.</p>
  <div class="demo" id="pxChDemo">
    <div class="tag">Demo</div><h4>Split an image into its channels</h4>
    <div class="btnrow" id="pxMode" role="group" aria-label="How to show the channels"><button data-v="gray" class="pri" aria-pressed="true">as greyscale</button><button data-v="tint" aria-pressed="false">tinted</button></div>
    <div class="px-ch" id="pxCh"></div>
    <p class="hint">Greyscale is a weighted sum of the three channels (green counts most because the eye is most sensitive there). Hue comes from the HSV colour space. Alpha is a fourth channel for opacity, here a gradient from left to right.</p>
  </div>
  <p>A pixel can hold much more than RGB:</p>
  <div class="tablewrap"><table>
    <tr><th>Type</th><th>C</th><th>Content</th><th>Where</th></tr>
    <tr><td><b>Greyscale</b></td><td>1</td><td>brightness</td><td><code>(H, W)</code>, PIL mode <code>L</code></td></tr>
    <tr><td><b>RGB</b></td><td>3</td><td>red, green, blue</td><td>standard photo, PIL, matplotlib</td></tr>
    <tr><td><b>BGR</b></td><td>3</td><td>the same, reversed order</td><td><code>cv2.imread</code></td></tr>
    <tr><td><b>RGBA</b></td><td>4</td><td>RGB + alpha (opacity)</td><td>PNG with transparency</td></tr>
    <tr><td><b>Palette</b></td><td>1</td><td>index into a colour table (at most 256 colours)</td><td>GIF, PIL mode <code>P</code></td></tr>
    <tr><td><b>RGB-D</b></td><td>4</td><td>RGB + depth (distance to the camera)</td><td>Kinect, RealSense, LiDAR</td></tr>
    <tr><td><b>Multispectral</b></td><td>4–13</td><td>RGB + near infrared and more bands</td><td>satellites (Sentinel-2: 13 bands)</td></tr>
    <tr><td><b>Hyperspectral</b></td><td>100+</td><td>many narrow wavelengths</td><td>agriculture, medicine</td></tr>
    <tr><td><b>Label mask</b></td><td>1</td><td>class ID per pixel</td><td>ground truth for <a href="#det-seg">segmentation</a></td></tr>
    <tr><td><b>HSV, LAB, YCbCr</b></td><td>3</td><td>the same information in another colour space</td><td>colour segmentation; JPEG works in YCbCr internally</td></tr>
  </table></div>

  <h4>Bit depth and dtype</h4>
  <p>The bit depth says how finely a value is graded. 8 bits per channel give 256 levels, with three channels 256³ ≈ 16.7 million colours.</p>
  <div class="px-levels" id="pxLevels"></div>
  <div class="tablewrap"><table>
    <tr><th>dtype</th><th>Range</th><th>Used for</th></tr>
    <tr><td><code>uint8</code></td><td>0 to 255</td><td>standard for photos and image files</td></tr>
    <tr><td><code>uint16</code></td><td>0 to 65,535</td><td>medicine (DICOM), RAW, scientific cameras</td></tr>
    <tr><td><code>float32</code></td><td>usually 0.0 to 1.0</td><td>input for neural networks, HDR</td></tr>
    <tr><td><code>bool</code></td><td>0 or 1</td><td>binary masks</td></tr>
  </table></div>
  <div class="demo" id="pxCalcDemo">
    <div class="tag">Demo</div><h4>How much memory does an image need?</h4>
    <p class="hint">Uncompressed in RAM: H × W × C × bytes per value. Try a batch of float32 images: that is how fast GPU memory fills up.</p>
    <div class="px-calc">
      <label for="pxH">Height H<input id="pxH" type="number" min="1" value="1080"></label>
      <label for="pxW">Width W<input id="pxW" type="number" min="1" value="1920"></label>
      <label for="pxC">Channels C<select id="pxC"><option value="1">1 · greyscale</option><option value="3" selected>3 · RGB</option><option value="4">4 · RGBA</option><option value="13">13 · Sentinel-2</option></select></label>
      <label for="pxD">dtype<select id="pxD"><option value="1" selected>uint8 · 1 byte</option><option value="2">uint16 · 2 bytes</option><option value="4">float32 · 4 bytes</option></select></label>
    </div>
    <div class="stats"><span>One image <b id="pxM1"></b></span><span>Batch of 32 <b id="pxM32"></b></span></div>
    <pre><code id="pxMCalc"></code></pre>
  </div>

  <h4>Memory layout: HWC or CHW</h4>
  <p>Memory is one-dimensional. A 2 × 2 RGB image takes 12 values, and the only question is the order they are stored in. NumPy, PIL, OpenCV and TensorFlow put the three values of a pixel next to each other (<b>HWC</b>, interleaved). PyTorch stores all R values first, then all G, then all B values (<b>CHW</b>, planar); a mini-batch is <code>[B, C, H, W]</code>.</p>
  <figure class="fig px-layout" id="pxLayout">
    <div class="px-mini" id="pxMini" aria-label="2 × 2 image with four coloured pixels"></div>
    <div class="px-strips">
      <div><b>HWC</b> <span class="muted">NumPy, PIL, OpenCV</span><div class="px-strip" id="pxHWC"></div></div>
      <div><b>CHW</b> <span class="muted">PyTorch</span><div class="px-strip" id="pxCHW"></div></div>
    </div>
    <figcaption>The same twelve numbers in a different order. <code>img.transpose(2, 0, 1)</code> turns HWC into CHW, <code>t.permute(1, 2, 0)</code> turns it back.</figcaption>
  </figure>

  <h4>Image file: signature, header, metadata, pixels</h4>
  <p>On disk the array is not stored raw but compressed, with a header in front. The first bytes are a <b>signature</b> (magic bytes): software recognises the format by them, not by the file extension.</p>
  <div class="px-file">
    <b>PNG</b> <span class="muted">lossless, made of chunks</span>
    <div class="px-bytes">
      <div class="px-seg sig"><code>89 50 4E 47 0D 0A 1A 0A</code><span>signature «‰PNG»</span></div>
      <div class="px-seg"><code>IHDR</code><span>width, height, bit depth, colour type</span></div>
      <div class="px-seg meta"><code>eXIf · iCCP · tEXt</code><span>metadata, colour profile</span></div>
      <div class="px-seg data"><code>IDAT …</code><span>pixels, row filter + Deflate (as in ZIP)</span></div>
      <div class="px-seg"><code>IEND</code><span>end</span></div>
    </div>
    <b>JPEG</b> <span class="muted">lossy, made of markers</span>
    <div class="px-bytes">
      <div class="px-seg sig"><code>FF D8</code><span>SOI, start</span></div>
      <div class="px-seg meta"><code>FF E1 · APP1</code><span>EXIF: camera, GPS, orientation</span></div>
      <div class="px-seg"><code>FF DB · DQT</code><span>quantisation tables (quality)</span></div>
      <div class="px-seg"><code>FF C0 · SOF0</code><span>size, channels, subsampling</span></div>
      <div class="px-seg data"><code>FF DA · SOS …</code><span>YCbCr, 8 × 8 blocks, DCT, Huffman</span></div>
      <div class="px-seg"><code>FF D9</code><span>EOI, end</span></div>
    </div>
  </div>
  <div class="tablewrap"><table>
    <tr><th>Format</th><th>Compression</th><th>Channels / bits</th><th>Good for</th></tr>
    <tr><td><b>BMP</b></td><td>none</td><td>RGB(A), 8 bits</td><td>raw pixels, rare today</td></tr>
    <tr><td><b>PNG</b></td><td>lossless</td><td>1–4, 8 or 16 bits</td><td>masks, screenshots, transparency</td></tr>
    <tr><td><b>JPEG</b></td><td>lossy</td><td>1 or 3, 8 bits</td><td>photos; never for masks</td></tr>
    <tr><td><b>WebP, AVIF</b></td><td>both</td><td>up to 4, 8–12 bits</td><td>web, smaller than JPEG</td></tr>
    <tr><td><b>GIF</b></td><td>lossless</td><td>palette, at most 256 colours</td><td>animations, graphics</td></tr>
    <tr><td><b>TIFF</b></td><td>selectable</td><td>any, up to 32-bit float</td><td>satellites (GeoTIFF), microscopy</td></tr>
    <tr><td><b>RAW, DNG</b></td><td>mostly none</td><td>1 (Bayer), 12–14 bits</td><td>photography, full sensor data</td></tr>
    <tr><td><b>DICOM</b></td><td>selectable</td><td>1, 12–16 bits</td><td>CT, MRI, X-ray, with patient data</td></tr>
  </table></div>
  <p>Besides the pixels the file carries <b>metadata</b>: EXIF (camera, exposure, date, GPS, orientation), an ICC colour profile (sRGB, Display P3) and the resolution in DPI.</p>

  <h4>From sensor to array</h4>
  <div class="px-pipe">
    <div><span class="muted">Sensor</span><b>Bayer filter</b><div class="px-bayer" id="pxBayer" aria-label="Bayer pattern RGGB, 6 × 6 cells"></div><span>Each photo cell measures only R, G or B. Green appears twice.</span></div>
    <div><span class="muted">Camera</span><b>Demosaicing</b><span>Interpolate the two missing colours of each pixel from its neighbours: 3 channels.</span></div>
    <div><span class="muted">Camera</span><b>White balance, gamma</b><span>Correct colour casts, map values non-linearly to sRGB.</span></div>
    <div><span class="muted">Encoder</span><b>Compression</b><span>Write JPEG, PNG or HEIC, attach EXIF and ICC profile.</span></div>
    <div><span class="muted">Python</span><b>Decoder</b><span><code>cv2.imread</code> or <code>Image.open</code> unpacks into a <code>uint8</code> array <code>(H, W, C)</code>.</span></div>
  </div>
  <p>This is the same chain as the image formation model of section 1, seen from the data: demosaicing and JPEG compression add errors of their own on top of the noise n.</p>

  <div class="falle"><b>Pitfall</b><ul>
    <li><b>OpenCV loads BGR.</b> In matplotlib the colours then look bluish: <code>cv2.cvtColor(img, cv2.COLOR_BGR2RGB)</code>.</li>
    <li><b>Row before column.</b> NumPy indexes <code>img[y, x]</code>, but OpenCV functions such as <code>cv2.circle</code> want points as <code>(x, y)</code>.</li>
    <li><b>uint8 overflow.</b> <code>np.uint8(200) + np.uint8(100)</code> gives 44. Before computing: <code>img.astype(np.float32) / 255</code>.</li>
    <li><b>4 instead of 3 channels.</b> A PNG with alpha does not fit a model that expects RGB: <code>Image.open(p).convert("RGB")</code>.</li>
    <li><b>EXIF rotation.</b> Phone photos are displayed rotated, but the pixels are stored unrotated in the file: <code>ImageOps.exif_transpose(img)</code>.</li>
    <li><b>Masks as JPEG.</b> Compression changes label IDs at the edges; always save masks as PNG.</li>
  </ul></div>
  <div class="merk"><b>Key point</b><p>An image is an array <code>(H, W, C)</code> with a dtype. The channels can be colour, opacity, depth or classes. In RAM the layout matters (HWC or CHW), on disk the format (lossless or not) and the metadata. Before any model, look at <code>shape</code>, <code>dtype</code>, <code>min</code> and <code>max</code> first.</p></div>

  <h3 id="cv-restauration">3 · Restoration: denoising, deblurring, super-resolution</h3>
  <p>All three tasks are «image in, image out». Each has classical methods and deep learning.</p>
  <div class="tablewrap"><table>
    <tr><th>Task</th><th>Classical</th><th>Deep learning</th></tr>
    <tr><td><b>denoising</b></td><td>Gaussian filter, bilateral filter (keeps edges), non-local means, BM3D (transform domain)</td><td>CNN with skip connections (U-Net), transformers (SwinIR, Restormer)</td></tr>
    <tr><td><b>deblurring</b></td><td><i>Non-blind</i> (PSF known): inverse filter, Wiener filter, Richardson-Lucy, total variation</td><td><i>Blind</i> (PSF unknown): DeblurGAN (CNN + discriminator), Restormer</td></tr>
    <tr><td><b>super-resolution</b></td><td>Interpolation: bilinear, bicubic, Lanczos; sparse coding</td><td>SRCNN (first CNN, 3 layers), EDSR, transformers (SwinIR, HAT), ESRGAN</td></tr>
  </table></div>
  <h4>How a network learns restoration</h4>
  <p>You need <b>pairs</b> (degraded, clean). They are often made artificially: take clean images and apply noise, blur or shrinking yourself. The network Φ with weights θ then learns</p>
  <pre><code>θ* = argmin_θ  Σᵢ  L( Φ_θ(Iᵢ), fᵢ )</code></pre>
  <p>So it learns implicitly what clean images look like, without having to estimate the PSF or a noise model explicitly.</p>
  <ul>
    <li><b>Skip connections (U-Net):</b> the encoder shrinks, the decoder enlarges again, and connections copy fine detail from the encoder straight to the decoder. Without them edges would be lost in the <i>bottleneck</i>.</li>
    <li><b>Loss:</b> <b>L1</b> (mean absolute error) gives sharper images than <b>L2</b> (MSE), which tends towards the mean of all plausible images and looks washed out. Add a <b>perceptual loss</b> (distance in the features of a pretrained network such as VGG) and a <b>GAN loss</b> (a discriminator penalises unnatural textures, see <a href="#gen">Generative Models</a>).</li>
    <li><b>Transformers:</b> self-attention sees the whole image from the first layer (large blur, distant similar parts). Full attention costs too much on large images; so SwinIR and Restormer work with windows or channels.</li>
  </ul>
  <div class="falle"><b>Pitfall</b><p>PSNR rewards pixel closeness, not good looks. An L2-trained network reaches high PSNR with a soft image; a GAN network looks sharper but has lower PSNR because it <i>invents</i> plausible detail. For medical or forensic images invented detail is a risk.</p></div>

  <h3 id="cv-methoden">4 · Overview: tasks, models, loss, metric</h3>
  <p>The rows correspond to steps 1 to 3 and 8 of the figure «The whole workflow at a glance».</p>
  <div class="tablewrap"><table>
    <tr><th>Task</th><th>Output</th><th>Models</th><th>Loss</th><th>Metric</th></tr>
    <tr><td><b>denoising</b></td><td>Image</td><td>Gaussian, BM3D; U-Net, SwinIR, Restormer</td><td>L1, perceptual</td><td>PSNR, SSIM</td></tr>
    <tr><td><b>deblurring</b></td><td>Image</td><td>Wiener, Richardson-Lucy; DeblurGAN, Restormer</td><td>L1, frequency loss, GAN</td><td>PSNR, SSIM</td></tr>
    <tr><td><b>super-resolution</b></td><td>Image, larger</td><td>bicubic; SRCNN, EDSR, SwinIR, ESRGAN</td><td>L1 / MSE, GAN</td><td>PSNR, SSIM, appearance</td></tr>
  </table></div>
  <div class="merk"><b>Key point</b><p>All three tasks are image in, image out. They differ in the degradation that is undone, hardly in the model: a U-Net with skip connections or a transformer, L1 loss, PSNR and SSIM as the metric.</p></div>

  <h3 id="cv-best">5 · Best practices</h3>
  <p>On top of the <a href="#cnn-best">best practices from CNN</a>, for restoration:</p>
  <div class="bp-check">
    <div><b>Baseline and model choice</b><ul>
      <li>First a classical method as the baseline: median filter for salt-and-pepper noise, Gaussian or bilateral filter and NLM for denoising, bicubic for super-resolution. Sometimes that is already enough.</li>
      <li>Test a pretrained model zero-shot on your own images first and fine-tune only if a gap remains and suitable data is available.</li>
      <li>The newest model is not automatically the best: what counts is whether it is built for your task, your images and your hardware.</li>
    </ul></div>
    <div><b>Data and degradation</b><ul>
      <li>Train with realistic degradation: real sensor noise is not Gaussian (Poisson in low light, speckle in ultrasound and radar). Vary the noise level during training.</li>
      <li>Adapt the training images to the deployment site: ready-made models and datasets mostly consist of clean images. If the images in use are blurry, noisy or have a blue tint, alter the clean images in exactly that way (blur, noise, colour cast) and fine-tune on them.</li>
      <li>Watch for domain shift: a model that learned on photos helps little with X-ray or microscope images.</li>
    </ul></div>
    <div><b>Comparing fairly</b><ul>
      <li>Measure all methods on the same test images with the same metric, plus runtime and number of parameters.</li>
      <li>Do not overrate small differences: +0.05 dB PSNR over bicubic is about 1 % less MSE and lies within normal variation (another seed, other test images). Good networks are 2 to 4 dB above bicubic. Compute PSNR per image and compare over several seeds.</li>
      <li>Look at PSNR and SSIM <b>and</b> image crops: a good number can still look washed out.</li>
    </ul></div>
    <div><b>Limits</b><ul>
      <li>Super-resolution and generative restoration <b>invent</b> plausible details. In medicine, forensics or metrology such an image must not be used as a measurement.</li>
      <li>Also test on images from other cameras and lighting conditions before the model is deployed.</li>
    </ul></div>
  </div>
  <div class="merk"><b>Key point</b><p>Classical baseline first, test pretrained models zero-shot first, degrade realistically, compare fairly on the same test images and look at images, not just numbers.</p></div>
`,
  quiz: [
    { q: `What is the image formation model, and what do its three parts mean?`, a: `<code>I = f ⊛ h + n</code>. <b>f</b> is the ideal image, <b>h</b> the PSF (smearing by optics, motion, focus, as a convolution), <b>n</b> the noise. I is the capture.` },
    { q: `What does the shape <code>(480, 640, 3)</code> mean, and how do you access the pixel in column 10, row 20?`, a: `480 rows (H), 640 columns (W), 3 channels (RGB). Access is row first: <code>img[20, 10]</code> gives the three values [R, G, B]. The origin is at the top left.` },
    { q: `Why do images from <code>cv2.imread</code> look bluish in matplotlib?`, a: `OpenCV stores the channels in BGR order, matplotlib expects RGB. Red and blue are swapped. Fix: <code>cv2.cvtColor(img, cv2.COLOR_BGR2RGB)</code>.` },
    { q: `How much memory does a 1920 × 1080 RGB image need as uint8 and as float32?`, a: `H × W × C × bytes: 1080 · 1920 · 3 · 1 ≈ 6.2 MB as uint8, four times as much (≈ 24.9 MB) as float32.` },
    { q: `What is the difference between HWC and CHW?`, a: `The same numbers in a different order. HWC (NumPy, PIL, OpenCV) puts the channels of one pixel side by side, CHW (PyTorch) stores all R, then all G, then all B values. Convert with <code>transpose(2, 0, 1)</code>.` },
    { q: `Why are segmentation masks saved as PNG and not as JPEG?`, a: `JPEG is lossy: compression changes values at edges, class 2 may become 3 or 1. PNG is lossless, the label IDs stay exact.` },
    { q: `What does an image file contain besides the pixels?`, a: `A signature (magic bytes, e.g. <code>FF D8</code> for JPEG), a header with size, bit depth and colour type, metadata (EXIF with camera, GPS, orientation; ICC colour profile) and the compressed pixel data.` },
    { q: `Which restoration task undoes which part of the model?`, a: `<b>denoising</b> removes n, <b>deblurring</b> undoes the convolution with h, <b>super-resolution</b> restores fine detail after shrinking.` },
    { q: `Why are these tasks «ill-posed»?`, a: `Many possible originals f fit one capture I. Without prior knowledge of natural images (filter rules or learned from data) the solution is not unique.` },
    { q: `When is the median filter better than the mean filter?`, a: `With outliers such as salt-and-pepper noise: a single extreme value does not move the median, but moves the mean a lot. The median also preserves edges better.` },
    { q: `Why L1 instead of L2 as the loss in restoration?`, a: `L2 (MSE) tends towards the mean of all plausible images and gives washed-out results; L1 usually gives sharper images.` },
    { q: `What are skip connections in the U-Net for?`, a: `They carry fine detail (edges, textures) from the encoder straight to the decoder, which would be lost in the bottleneck. They also shorten the path for the gradient.` },
    { q: `Where is the origin (0, 0) of an image array, and in which order does NumPy index?`, a: `Top left. NumPy indexes row before column, <code>img[y, x]</code>; OpenCV functions such as <code>cv2.circle</code> however want points as <code>(x, y)</code>.`, c: [`The origin is top left`, `NumPy indexes <code>img[y, x]</code>, row before column`, `The origin is bottom left as in a chart`, `NumPy indexes <code>img[x, y]</code>`], ok: 2 },
    { q: `What does <code>np.uint8(200) + np.uint8(100)</code> give, and how do you avoid it?`, a: `44, because <code>uint8</code> only holds 0 to 255 and overflows (300 − 256). Before computing, <code>img.astype(np.float32) / 255</code>.`, c: [`44`, `300`, `255`, `An error`] },
    { q: `How many colours do 8 bits per channel give with three channels?`, a: `8 bits = 256 levels per channel, together 256³ ≈ 16.7 million colours.`, c: [`≈ 16.7 million`, `768`, `65,536`, `≈ 4.3 billion`] },
    { q: `Why does green count most when converting to greyscale?`, a: `The eye is most sensitive to green. Greyscale is therefore computed as a weighted sum of the three channels, not as a plain average.` },
    { q: `A PNG has 4 channels, your model expects RGB. What is the fourth, and how do you solve it?`, a: `The alpha channel (opacity). Bring it to three channels with <code>Image.open(p).convert("RGB")</code>.` },
    { q: `Phone photos look right in the viewer but rotated in the model. Why, and what helps?`, a: `The pixels are stored unrotated in the file; the rotation is only in the EXIF field orientation. <code>ImageOps.exif_transpose(img)</code> rotates the pixels accordingly.`, c: [`The rotation is only in the EXIF, the pixels are stored unrotated`, `The model rotates images at random (augmentation)`, `JPEG always stores portrait images rotated`, `OpenCV loads images rotated by 90°`] },
    { q: `Where do the training pairs (degraded, clean) for a restoration network usually come from?`, a: `You take clean images and degrade them yourself with noise, blur or downscaling. The network learns to undo the degradation.` },
    { q: `An L2 network reaches a high PSNR but the image looks soft. A GAN network looks sharper but has a lower PSNR. How does that fit together?`, a: `PSNR rewards pixel closeness, not good looks. L2 tends towards the average of all plausible images and looks washed out; the GAN invents sharp but not pixel-exact details. So look at PSNR, SSIM and image crops together.`, c: [`PSNR rewards pixel closeness, not good looks`, `L2 tends towards the average of all plausible images`, `A high PSNR guarantees a sharp image`, `GANs optimise the PSNR directly`], ok: 2 },
    { q: `Which classical baselines do you use before a network for denoising and super-resolution?`, a: `Denoising: median filter for salt-and-pepper noise, Gaussian or bilateral filter and NLM. Super-resolution: bicubic.` },
    { q: `Why does real sensor noise matter for training, and what does it look like?`, a: `A network trained only on Gaussian noise fails on real recordings. Real noise is often Poisson (low light) or speckle (ultrasound, radar), and its strength varies.` },
    { q: `May a super-resolution image be used as a measurement in medicine or forensics?`, a: `No. Super-resolution and generative restoration invent plausible details that were not measured in the original.`, c: [`No, the details are invented, not measured`, `Yes, if the PSNR is high enough`, `Yes, super-resolution restores the original exactly`, `Only for greyscale images`] },
  ],
});
