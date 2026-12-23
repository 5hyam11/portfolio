/* Every project on the site. Home cards, record wall and project pages all read from here. */
const GH = 'https://github.com/5hyam11/';
const PROJECTS = [
  {
    slug: 'shopshadow', page: 'shopshadow.html', photo: 'assets/shopshadow-robot.jpg', title: 'ShopShadow', sub: 'Autonomous shopping cart that follows you and bills itself',
    badge: 'CruzHacks winner', win: true, cats: ['Embedded', 'Perception'], colors: ['#ff4a1c', '#7a1500'],
    stack: ['C++', 'Python', 'YOLOv8', 'ONNX', 'OAK-D', 'UWB', 'EKF', 'Flask', 'Raspberry Pi', 'Arduino'],
    metrics: [['90%', 'val accuracy'], ['−40%', 'inference latency'], ['−60%', 'checkout time']],
    chapters: [
      { shape: 'cart', h: 'The idea', p: 'A shopping cart that trails its shopper and keeps a running bill, so there is nothing to push and nothing to scan at the end. Built at CruzHacks, where it won.' },
      { shape: 'hwShop', h: 'What is on the cart', p: 'The hardware, as it is wired.', points: ['OAK-D camera running the YOLOv8 model on-device.', 'Raspberry Pi running the EKF and the cart logic.', 'Arduino reading the ultrasonic and IR sensor pairs.', 'UWB and Bluetooth ranging to find the shopper.'] },
      { shape: 'follow', h: 'Following a person', p: 'The cart has to know where you are before it can follow you.', points: ['Fused Bluetooth RSSI with UWB ranging, smoothed through a ring-buffer filter.', 'Follows at up to 1.2 m/s while avoiding obstacles.', 'Over 70% path-tracking accuracy across measured trials.'] },
      { shape: 'sensors', h: 'Not hitting things', p: 'An EKF on a Raspberry Pi builds a relative obstacle map from sensors read by an Arduino.', points: ['3 ultrasonic/IR sensor pairs streamed from the Arduino.', 'Estimates distance to obstacles within about 1–2 m of the cart.'] },
      { shape: 'vision', h: 'Seeing the groceries', p: 'A custom YOLOv8 model recognises what goes in and sends it to the bill.', points: ['Trained on 17K+ grocery images to 90% validation accuracy.', 'ONNX export and quantization for the OAK-D cut inference latency 40%.', 'Detections feed a Flask billing API at 5 items/sec, cutting checkout time 60% over measured trials.'] },
    ],
  },
  {
    slug: 'act-tac-toe', title: 'ACT-Tac-Toe', sub: 'A robot arm that plays tic-tac-toe with a learned policy',
    badge: 'VLA', cats: ['Manipulation', 'AI'], colors: ['#2a3cff', '#0b0f4d'],
    stack: ['Python', 'PyTorch', 'ACT', 'VLA', 'Minimax', 'A100 / H100'],
    metrics: [['85%', 'grasp success (held-out)'], ['100', 'teleop demos'], ['10–15', 'GPU-hours']],
    chapters: [
      { shape: 'board', h: 'Strategy and execution, split', p: 'Choosing a move and physically making it are different problems, so the system solves them separately.', points: ['A Minimax engine with optimal-play guarantees selects the move.', 'A trained ACT policy performs the pick-and-place on a physical 3×3 board.'] },
      { shape: 'arm', h: 'The arm', p: 'The policy drives the arm from what its cameras see and where its joints are.', points: ['Synchronized RGB, depth and 6-DOF joint-state data.'] },
      { shape: 'demos', h: 'Learning from demonstrations', p: 'The policy learned the motion by watching it done.', points: ['100 teleoperation demonstrations.', 'Trained on NVIDIA A100/H100 GPUs, 10–15 GPU-hours.'] },
      { shape: 'target', h: 'Result', p: '85% grasp success on held-out target positions the policy never saw during training.' },
    ],
  },
  {
    slug: 'gyro', title: 'Gyro', sub: 'Competition robot with a beacon tracker and flywheel launcher',
    badge: 'Winner', win: true, cats: ['Embedded'], colors: ['#d99a1c', '#4a2c00'], repo: 'Gyro_Robot',
    stack: ['C', 'PIC32', 'ES Framework', 'BLDC', 'Analog Circuits', 'Mecanum'],
    metrics: [['1st', 'place'], ['2.3 kHz', 'beacon'], ['9.3 kHz', 'sample rate']],
    chapters: [
      { shape: 'robot', h: 'The robot', p: 'An autonomous competition robot on a Mecanum platform with a dual-flywheel launcher. It took first place.' },
      { shape: 'hwGyro', h: 'The hardware', p: 'Everything on the robot runs from one PIC32.', points: ['PIC32 board running the ES Framework state machine.', 'Two BLDC flywheels, each with its own PWM channel.', 'Analog optical front-end for the beacon, plus bump, tape and IR sensors.', 'Mecanum wheels for the drive.'] },
      { shape: 'beacon', h: 'Finding the beacon', p: 'It aims by locking onto an optical beacon.', points: ['Analog transimpedance and bandpass front-end.', 'Custom frequency-domain processing with smoothing pulls heading from a 2.3 kHz beacon sampled at 9.3 kHz.'] },
      { shape: 'states', h: 'Behaviour', p: 'A hierarchical state machine built on the ES Framework runs the whole match.', points: ['Dual-BLDC flywheel launcher with independent per-motor PWM for tunable spin.', 'Drivers for bump, tape and IR sensors.'] },
      { shape: 'signal', h: 'The competition-day bug', p: 'Beacon detection passed in the lab and failed on the field. The cause was ambient-light interference, fixed by retuning the digital filter on site.' },
    ],
  },
  {
    slug: 'qubo', title: 'QUBO Path Planner', sub: 'Benchmarking quantum-inspired optimization against classical search',
    badge: 'Research', cats: ['Research', 'Planning'], colors: ['#7a2cff', '#1d0647'], repo: 'Qubo_path_planner',
    stack: ['Python', 'QUBO', 'Simulated Annealing', 'A*', 'RRT*', 'D-Wave', 'NetworkX'],
    metrics: [['135K', 'planner runs'], ['425 → 756', 'vars: 70% → 0% success'], ['10⁴×', 'A* vs QUBO+SA speed']],
    chapters: [
      { shape: 'grid', h: 'The question', p: 'Can a quantum-inspired formulation solved by simulated annealing beat classical search at grid path planning? A*, RRT* and QUBO are run on the same problems.' },
      { shape: 'lattice', h: 'Space and time in one energy function', p: 'Each binary variable says a robot is in a cell at a time step.', points: ['Path cost plus penalty terms for occupancy, start, goal, obstacles and motion feasibility.', 'An inter-robot collision term lets multiple robots be planned jointly.'] },
      { shape: 'cliff', h: 'The feasibility cliff', p: 'Simulated annealing does not degrade gently.', points: ['70% success at 425 binary variables (5×5 grid).', '0% at 756 (6×6), reported with 95% confidence intervals.', 'On classical hardware A* solves in about 0.05 ms, QUBO + SA in about 5,000 ms.'] },
      { shape: 'swarm', h: 'Many robots', p: 'Planning robots one after another breaks down as the robot count grows.', points: ['Sequential RRT* joint success falls from about 70% to 6% going from 2 to 4 robots.', 'A failure classifier separates no-path, reservation-conflict and timeout cases.'] },
    ],
  },
  {
    slug: 'dreamloop', title: 'DreamLoop', sub: 'Generative weather for stress-testing AV perception',
    badge: 'NemoClaw', cats: ['Perception', 'AI'], colors: ['#0f7d9d', '#032a38'], repo: 'NemoClaw',
    stack: ['PyTorch', 'NVIDIA Cosmos', 'Helios V2V', 'DGX Spark', 'Docker / NGC', 'YOLOv8', 'React', 'Vite'],
    metrics: [['GB10', 'Grace Blackwell'], ['5', 'video outputs']],
    chapters: [
      { shape: 'road', h: 'The idea', p: 'Rare weather is hard to record, so generate it. DreamLoop takes a Waymo dashcam clip and turns it into flood and blizzard variants.' },
      { shape: 'rain', h: 'Making weather', p: 'Video-to-video models transform the clip on an NVIDIA DGX Spark.', points: ['Cosmos-Drive-Dreams and Helios, run inside an NGC PyTorch container.', 'A fallback path runs Helios directly on the trimmed clip.'] },
      { shape: 'hud', h: 'Showing the failure modes', p: 'The demo overlays two versions of detection boxes on the flooded footage to illustrate what robust and brittle perception look like.', points: ['Clean boxes come from YOLO detections.', 'The "untrained" version adds simulated dropouts, jitter and ghost boxes.'] },
    ],
  },
  {
    slug: 'backseat-driver', title: 'Backseat Driver', sub: 'Real-time car and pedestrian perception on a Raspberry Pi 4B',
    badge: 'Edge', cats: ['Perception', 'Embedded'], colors: ['#0f9d6b', '#04341f'], repo: 'Pi_Cv_implementation',
    stack: ['Python', 'YOLOv8n', 'NCNN', 'OpenCV', 'Raspberry Pi 4B', 'Arduino', 'HTTP'],
    metrics: [['Pi 4B', 'on-device'], ['500 ms', 'update interval'], ['3', 'run modes']],
    chapters: [
      { shape: 'car', h: 'The idea', p: 'A second pair of eyes for the driver, running on a Raspberry Pi with a USB webcam.' },
      { shape: 'hwPi', h: 'The hardware', p: 'A small stack that sits on the dashboard.', points: ['Raspberry Pi 4B running the detector.', 'USB webcam for the road view.', 'Arduino driving the heads-up style display.'] },
      { shape: 'pi', h: 'Fast enough on a Pi', p: 'YOLOv8n exported to NCNN, with a centroid tracker and a traffic-state classifier on top.', points: ['NCNN at 320 px runs around 5–7 FPS, against about 1.5–2 FPS in PyTorch.'] },
      { shape: 'hud', h: 'What the driver sees', p: 'Perception turns into something glanceable.', points: ['Annotated video streams to a browser, colour-coded for moving cars, stopped cars and pedestrians.', 'Perception JSON goes to a backend every 500 ms.', 'An Arduino drives a small dashboard display in a heads-up style.'] },
    ],
  },
  {
    slug: 'car-perception', title: 'Car Perception Net', sub: 'One network for make, parts and damage',
    badge: 'Multi-task', cats: ['Perception', 'AI'], colors: ['#c2342b', '#3b0806'], repo: 'Car_perception',
    stack: ['PyTorch', 'ResNet', 'ASPP', 'Focal Loss', 'Uncertainty Weighting'],
    metrics: [['3', 'tasks, 1 backbone'], ['~3×', 'compute saved']],
    chapters: [
      { shape: 'car', h: 'One photo, three answers', p: 'What make is it, where are its parts, and is it damaged? Three models would be wasteful, so one encoder serves all three.' },
      { shape: 'network', h: 'Architecture', p: 'A shared ResNet-18 encoder feeds three heads.', points: ['Make classification: pooled features into an MLP.', 'Part segmentation: ASPP decoder with skip connections.', 'Damage detection: ASPP with channel attention.'] },
      { shape: 'layers', h: 'Balancing the losses', p: 'Damaged pixels are rare and the tasks have different scales.', points: ['Focal loss focuses training on the rare damage pixels.', 'Learned uncertainty weighting (Kendall et al., 2018) balances the three tasks.', 'Images with only some labels still train the network.'] },
    ],
  },
  {
    slug: 'multi-task-perception', title: 'Multi-Task Perception', sub: 'Segmentation, depth and surface normals from one image',
    badge: 'Multi-task', cats: ['Perception', 'AI'], colors: ['#1f6f8b', '#08202c'], repo: 'Multi_Taskl_Perception',
    stack: ['PyTorch', 'ResNet-18/34/50', 'ASPP', 'NYUv2'],
    metrics: [['3', 'dense tasks'], ['NYUv2', 'dataset']],
    chapters: [
      { shape: 'layers', h: 'Three views of one image', p: 'From a single RGB frame: what each pixel is, how far away it is, and which way its surface faces.' },
      { shape: 'network', h: 'Architecture', p: 'One pretrained ResNet encoder, three decoders.', points: ['ASPP on the deepest features for multi-scale context.', 'Progressive upsampling with skip connections.', 'Each task can be switched on or off in the config.'] },
      { shape: 'signal', h: 'Training it', p: 'Uncertainty weighting learns how much each task should count.', points: ['Full pipeline: training, evaluation, visualisation and demo inference.', 'A synthetic-data mode exercises everything with no downloads.'] },
    ],
  },
  {
    slug: 'signbridge', title: 'SignBridge', sub: 'iOS app translating sign language to speech and back',
    badge: 'iOS', cats: ['AI'], colors: ['#d9467a', '#43081f'], repo: 'Sign_Bridge',
    stack: ['Swift', 'SwiftUI', 'Vision Hand Pose', 'Speech', 'AVFoundation'],
    metrics: [['2-way', 'sign ↔ speech'], ['8', 'gestures']],
    chapters: [
      { shape: 'hand', h: 'Reading a hand', p: 'Apple Vision finds the hand joints, which are normalised and classified from finger-extension patterns.', points: ['8 gestures: HELLO, STOP, YES, NO, HELP, THANK YOU, PLEASE, MORE.', 'Temporal smoothing produces stable gesture tokens.'] },
      { shape: 'phone', h: 'From gestures to sentences', p: 'A phrase predictor turns tokens into sentences, which speech synthesis says aloud.' },
      { shape: 'signal', h: 'And back again', p: 'Speech recognition handles the reverse direction, so both people can talk.' },
    ],
  },
  {
    slug: 'jarvis', title: 'Jarvis', sub: 'Document-grounded RAG assistant',
    badge: 'RAG', cats: ['AI'], colors: ['#5b4ae0', '#130c42'], repo: 'jarvis-rag',
    stack: ['Python', 'FastAPI', 'LlamaIndex', 'ChromaDB', 'OpenAI', 'React', 'Render'],
    metrics: [['<1s', 'multi-doc query']],
    chapters: [
      { shape: 'docs', h: 'Ask your PDFs', p: 'Upload PDFs and ask questions across them, with answers grounded in retrieved passages.' },
      { shape: 'vectors', h: 'Retrieval', p: 'A FastAPI and LlamaIndex backend searches a ChromaDB vector store.', points: ['Sub-second multi-document querying.', 'Built to handle rate limits and concurrent users.'] },
      { shape: 'phone', h: 'Interface', p: 'A React frontend, deployed on Render.' },
    ],
  },
  {
    slug: 'llm-reasoning', title: 'LLM-Symbolic Reasoning', sub: 'Natural language to Prolog, plus a logic engine from scratch',
    badge: 'AIEA Lab', cats: ['Research', 'AI'], colors: ['#8a6d3b', '#261b08'], repo: 'aiea-lab.github.io', repoLabel: 'lab site',
    stack: ['Python', 'Prolog', 'LLMs', 'First-Order Logic'],
    metrics: [['100%', 'accuracy, custom KB'], ['300', 'logic programs']],
    chapters: [
      { shape: 'tree', h: 'A logic engine from scratch', p: 'Backward chaining over first-order logic, written in Python.', points: ['Recursive evaluation, unification and negation-as-failure.', 'Validated on 8 multi-step queries with 100% accuracy.'] },
      { shape: 'network', h: 'Language to logic', p: 'A reimplementation of Logic-LM (Pan et al., 2023) as a 3-stage natural-language-to-Prolog pipeline.' },
      { shape: 'docs', h: 'Results', p: '100% accuracy on a custom knowledge base, and 300 logic programs generated on the LogicalDeduction benchmark.' },
    ],
  },
];
