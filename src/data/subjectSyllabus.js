
export const subjectSyllabus = {
 
  "aiml": {
    modules: [
      {
        title: "M1 What AI Is — Search and Classical AI",
        topics: [
          "AI perspectives; rational-agent framing; brief AI history",
          "Agents and environments; PEAS; environment properties",
          "Uninformed search: BFS, DFS, uniform-cost, depth-limited, iterative deepening",
          "Informed search: A*, heuristics, admissibility, consistency; 8-puzzle and pathfinding",
          "Adversarial search: minimax and alpha-beta pruning",
          "Constraint satisfaction: backtracking, constraint propagation, Sudoku, N-Queens",
          "Lab: BFS, DFS and A* on a 2D grid; visualise explored states"
        ]
      },
      {
        title: "M2 Probability, Statistics, and Knowledge Representation",
        topics: [
          "Random variables; joint, marginal and conditional distributions; Bayes theorem",
          "Bayesian thinking: prior, likelihood, posterior; disease-test example",
          "Bernoulli, Binomial, Categorical, Gaussian and Poisson distributions",
          "Descriptive statistics: mean, median, standard deviation, percentiles",
          "Bias-variance trade-off; underfitting and overfitting",
          "Hypothesis testing: null/alternative, p-values, Type I and Type II errors",
          "Knowledge representation: propositional logic, first-order logic and ontologies",
          "Lab: EDA on a real Indian dataset using pandas"
        ]
      },
      {
        title: "M3 Supervised Learning — Regression and Classification",
        topics: [
          "Supervised learning: features X, labels y, learning f: X → y",
          "Linear regression: ordinary least squares, gradient descent, L1/L2 and ElasticNet",
          "Logistic regression: sigmoid, log-loss and decision boundary",
          "Decision trees and random forests: information gain, Gini, bagging",
          "Gradient boosting: XGBoost, LightGBM and CatBoost",
          "Support Vector Machines: maximum margin and kernel trick",
          "Train/validation/test split, k-fold CV, stratified sampling and data leakage",
          "Metrics: MSE/RMSE, accuracy, precision, recall, F1, ROC-AUC and confusion matrix",
          "Lab: supervised learning on Telco churn dataset"
        ]
      },
      {
        title: "M4 Unsupervised Learning and Dimensionality Reduction",
        topics: [
          "Unsupervised learning and structure discovery",
          "k-Means; elbow and silhouette methods",
          "Hierarchical clustering: agglomerative/divisive, dendrograms and linkage",
          "DBSCAN: density, eps and min-samples",
          "Gaussian mixture models and soft clustering",
          "PCA: variance-maximising directions and explained-variance ratio",
          "t-SNE and UMAP visualisation and interpretation",
          "Anomaly detection: isolation forest, one-class SVM and autoencoders",
          "Lab: customer segmentation, clustering and dimensionality reduction"
        ]
      },
      {
        title: "M5 Neural Networks — Foundations",
        topics: [
          "Artificial neuron and biological analogy",
          "Perceptron: algorithm, limitation and multilayer solution",
          "Multilayer perceptron and forward pass",
          "Activation functions: sigmoid, tanh, ReLU, LeakyReLU, GELU and SiLU",
          "Loss functions: MSE and cross-entropy",
          "Backpropagation and computational graph",
          "Training loop: epoch, batch, forward, loss, backward and optimizer",
          "PyTorch lab: MLP on MNIST/Fashion-MNIST; evaluate and plot loss"
        ]
      },
      {
        title: "M6 The Modern AI Landscape",
        topics: [
          "Transformer architecture and attention; comparison with CNNs and RNNs",
          "Pre-training and fine-tuning; GPT/BERT lineage",
          "Large Language Models and model capability tiers",
          "Generative AI: text, code and image generation",
          "Retrieval-Augmented Generation (RAG) and vector databases",
          "API versus self-hosted models: cost, latency, privacy and customisation",
          "Prompt engineering: zero-shot, few-shot and chain-of-thought",
          "AI safety and ethics: bias, hallucination, privacy, EU AI Act and India's DPDP Act",
          "Lab: HuggingFace sentiment, small LLM and PDF RAG"
        ]
      }
    ]
  },

  "embedded-iot": {
    modules: [
      {
        title: "CO1: STM32 Microcontroller Architecture",
        topics: [
          "Microcontroller vs microprocessor; on-chip memory, peripherals and connectivity",
          "ARM Cortex-M family and Cortex-M7 in STM32H7",
          "STM32H7 memory map: Flash, ITCM, DTCM, AXI SRAM and peripheral region",
          "Clock tree: HSE, HSI, PLL, system clock and prescalers",
          "NVIC: priorities, SysTick and vector table",
          "Boot sequence, startup file and transition from power-on to main()",
          "STM32CubeMX configuration and STM32CubeIDE",
          "First program: LED blink on Nucleo-H743ZI"
        ]
      },
      {
        title: "CO2: GPIO, ADC, Timers, PWM",
        topics: [
          "GPIO HAL modes: input, output, alternate function, pull-up/pull-down",
          "Reading buttons and driving LEDs using HAL",
          "Basic, general-purpose and advanced-control timers",
          "Timer counting, capture, compare and PWM generation",
          "PWM configuration: frequency, duty cycle and polarity",
          "STM32H7 SAR ADC: channels, resolution and sampling time",
          "Reading analog sensors at a fixed sample rate",
          "GPIO/ADC/PWM pitfalls and debugging"
        ]
      },
      {
        title: "CO3: Interrupts, Timers, and Periodic Tasks",
        topics: [
          "Polling versus interrupts",
          "NVIC priority and pre-emption",
          "ISR design: do's/don'ts and keeping handlers short",
          "Periodic timer interrupt and 1 kHz control-loop tick",
          "External interrupts (EXTI) and callbacks",
          "DMA fundamentals",
          "Bare-metal periodic task and tick-driven state machine",
          "When an RTOS is appropriate; course bare-metal scope"
        ]
      },
      {
        title: "CO4: Discrete-Time PID Control",
        topics: [
          "Continuous PID intuition: proportional, integral and derivative terms",
          "Discrete-time PID implementation on a microcontroller",
          "Sampling-rate selection relative to closed-loop bandwidth",
          "Output saturation and anti-windup",
          "Manual tuning using step responses",
          "PID loop on a 1 kHz timer tick",
          "Closed-loop response and stability verification",
          "Cascaded control loops: position and velocity"
        ]
      },
      {
        title: "CO5: Motor Drive Basics",
        topics: [
          "PWM motor drive and duty cycle as voltage proxy",
          "DC motor with H-bridge: direction and speed control",
          "BLDC motor: three-phase windings and six-step commutation",
          "Stepper motor: full-step and half-step modes",
          "Integrated H-bridge and three-phase motor-driver ICs",
          "Current sensing using shunt resistor and op-amp",
          "Safe current, temperature and dead-time limits",
          "Combine PID with a small motor drive"
        ]
      },
      {
        title: "CO6: CAN Bus Fundamentals",
        topics: [
          "CAN use in automotive/industrial systems; differential signalling and noise immunity",
          "CAN-H/CAN-L, twisted pair, 120 Ω termination and bit rates",
          "CAN frame: identifier, DLC, data field, CRC and ACK",
          "Identifier priority and bus arbitration",
          "CAN transceiver between MCU and bus",
          "STM32H7 FDCAN HAL configuration, transmit and receive",
          "Node-to-node telemetry using periodic state frames",
          "CANopen and J1939 awareness"
        ]
      }
    ]
  },

  "yoga": {
    modules: [
      {
        title: "Introduction",
        topics: [
          "Yoga origin and Patanjali's Yoga Sutras",
          "Branches: Hatha, Raja, Bhakti, Karma and Jnana Yoga",
          "Lifestyle management, stress relief, fitness and personal development"
        ]
      },
      {
        title: "Basic Knowledge (Theory)",
        topics: [
          "Eight limbs of Ashtanga Yoga: Yama, Niyama, Asana, Pranayama, Pratyahara, Dharana, Dhyana and Samadhi",
          "Discipline, regular practice and physical/mental health benefits",
          "Practice environment, timing, diet, lifestyle and safety precautions",
          "Breathing, Pranayama, meditation and relaxation techniques"
        ]
      },
      {
        title: "Practical Skills",
        topics: [
          "Standing asanas: Tadasana, Trikonasana and Vrikshasana",
          "Sitting asanas: Padmasana, Vajrasana and Ardha Matsyendrasana",
          "Supine asanas: Bhujangasana and Setubandhasana",
          "Prone asanas: Shalabhasana and Dhanurasana",
          "Balancing asanas: Garudasana and Natarajasana",
          "Relaxation asanas: Shavasana and Makarasana",
          "Pranayama: Anulom-Vilom, Bhramari, Kapalabhati and Bhastrika",
          "Breath awareness meditation, Om chanting and Yoga Nidra"
        ]
      },
      {
        title: "Fitness & Wellness Benefits",
        topics: [
          "Flexibility, strength and balance",
          "Concentration, memory and mental focus",
          "Stress, anxiety and fatigue reduction",
          "Healthy lifestyle and disease prevention"
        ]
      },
      {
        title: "Evaluation / Assessment",
        topics: [
          "Theory: 30%",
          "Practical skills: 50%",
          "Participation: 20%"
        ]
      }
    ]
  },
"math-engineers": {
  modules: [
    {
      title: "M1: Functions, Limits & Continuity (CO1)",
      topics: [
        "Functions, domain, range and graphs of standard functions",
        "Polynomial, rational, exponential, logarithmic and trigonometric functions",
        "Intuitive and formal limits; evaluating limits",
        "Limits at infinity and indeterminate forms",
        "Continuity and types of discontinuity",
        "Sequences and convergence",
        "Infinite series and simple convergence tests",
        "Engineering applications of limits and continuity"
      ]
    },
    {
      title: "M2: Differential Calculus (CO2)",
      topics: [
        "Derivative as rate of change and tangent slope",
        "Product, quotient and chain rules",
        "Higher-order derivatives and implicit differentiation",
        "Increasing/decreasing behaviour and concavity",
        "Maxima, minima and points of inflection",
        "Curve sketching using calculus",
        "Engineering optimisation problems",
        "Rates of change and related rates"
      ]
    },
    {
      title: "M3: Integral Calculus (CO3)",
      topics: [
        "Antiderivatives and indefinite integrals",
        "Definite integral and Fundamental Theorem of Calculus",
        "Integration by substitution",
        "Integration by parts and partial fractions",
        "Area under and between curves",
        "Volumes of solids of revolution",
        "Average value and applications of integration",
        "Trapezoidal and Simpson's numerical integration"
      ]
    },
    {
      title: "M4: Linear Algebra (CO4)",
      topics: [
        "Matrices, matrix operations and special matrices",
        "Determinants and properties",
        "Systems of linear equations and geometry",
        "Gaussian elimination and row-echelon form",
        "Rank and consistency",
        "Inverse of a matrix and computation",
        "Eigenvalues and eigenvectors",
        "Engineering applications of linear systems"
      ]
    },
    {
      title: "M5: Vectors & Multivariable Basics (CO5)",
      topics: [
        "Vectors in two and three dimensions; addition and scaling",
        "Dot and cross products and geometric meaning",
        "Functions of several variables and surfaces",
        "Partial derivatives and interpretation",
        "Gradient and directional derivatives",
        "Total differential and simple error estimation",
        "Double integrals over rectangular regions",
        "Engineering applications of vectors and partial derivatives"
      ]
    },
    {
      title: "M6: Probability & Statistics (CO6)",
      topics: [
        "Data, populations, samples and descriptive summaries",
        "Mean, median and mode",
        "Range, variance and standard deviation",
        "Sample space, events and probability axioms",
        "Conditional probability and independence",
        "Random variables and probability distributions",
        "Binomial and normal distributions",
        "Correlation and interpretation of relationships in data"
      ]
    }
  ]
},
"python": {
    modules: [
      {
        title: "M1: Computational Thinking & Python Basics",
        topics: [
          "Problem-solving steps and computational thinking",
          "Algorithms, flowcharts and pseudocode",
          "Python interpreter and IDLE",
          "Variables, identifiers, keywords and dynamic typing",
          "Integer, float, Boolean and string data types",
          "Literals and type conversion",
          "Input, print, comments and indentation",
          "PEP 8 coding style"
        ]
      },
      {
        title: "M2: Operators & Control Flow",
        topics: [
          "Arithmetic, relational and logical operators",
          "Assignment and membership operators",
          "Operator precedence",
          "Boolean logic",
          "if, if-else and elif statements",
          "while and for loops",
          "range() function",
          "break, continue and pass",
          "Loop else and nested control structures"
        ]
      },
      {
        title: "M3: Functions & Modularity",
        topics: [
          "Defining and calling functions",
          "Parameters and arguments",
          "Default and keyword arguments",
          "Return values and multiple return values",
          "Local and global scope",
          "Recursion: factorial and sum",
          "Modules and import statements",
          "math, random and statistics modules",
          "Top-down design using functions"
        ]
      },
      {
        title: "M4: Sequences, Strings & Dictionaries",
        topics: [
          "Lists, indexing and slicing",
          "List methods",
          "Mutability, aliasing and copying",
          "Tuples and tuple operations",
          "Sets and set operations",
          "Dictionaries and key-value pairs",
          "Strings and string operations",
          "String methods",
          "List and dictionary comprehensions"
        ]
      },
      {
        title: "M5: Files, Exceptions & Debugging",
        topics: [
          "Text files: open, read, write and close",
          "Using the with statement",
          "Reading and processing file lines",
          "Syntax, runtime and logical errors",
          "Understanding tracebacks",
          "try, except, else and finally",
          "raise statement and input validation",
          "Debugging and test cases",
          "Problem decomposition and refinement",
          "Data-processing case study"
        ]
      },
      {
        title: "M6: Intro to OOP, Libraries & Mini Project",
        topics: [
          "Objects, classes, attributes and methods",
          "Creating simple classes",
          "Constructors using __init__()",
          "Instance variables and methods",
          "Object-oriented modelling",
          "Introduction to NumPy",
          "Introduction to Matplotlib",
          "Combining functions, collections and files",
          "Dataset-based mini project",
          "Testing and project demonstration"
        ]
      }
    ]
  },

  "java": {
    modules: [
      {
        title: "M1: OOP Mental Model and Java Setup",
        topics: [
          "Introduction to object-oriented programming",
          "Procedural programming and OOP comparison",
          "Classes and objects concept",
          "Java platform and JVM",
          "JDK, JRE and JVM",
          "Java program structure",
          "Compilation and execution of Java programs"
        ]
      },
      {
        title: "M2: Classes, Objects and Encapsulation",
        topics: [
          "Class and object creation",
          "Fields, methods and constructors",
          "this keyword",
          "Access modifiers",
          "Encapsulation and data hiding",
          "Getters and setters",
          "Static members",
          "Packages and imports"
        ]
      },
      {
        title: "M3: Inheritance, Polymorphism and Interfaces",
        topics: [
          "Inheritance and its types",
          "extends keyword",
          "super keyword",
          "Method overriding",
          "Runtime polymorphism",
          "Abstract classes and methods",
          "Interfaces",
          "Multiple inheritance through interfaces"
        ]
      },
      {
        title: "M4: Exception Handling and I/O",
        topics: [
          "Errors and exceptions",
          "Exception hierarchy",
          "try and catch blocks",
          "finally block",
          "throw and throws",
          "Checked and unchecked exceptions",
          "File handling basics",
          "Input and output streams"
        ]
      },
      {
        title: "M5: Collections Framework and Generics",
        topics: [
          "Introduction to Java Collections Framework",
          "List, Set and Map interfaces",
          "ArrayList and LinkedList",
          "HashSet and TreeSet",
          "HashMap and TreeMap",
          "Iterators and collection traversal",
          "Generics and type safety",
          "Sorting collections"
        ]
      },
      {
        title: "M6: Modern Java — Lambdas, Streams, Records and AI Era",
        topics: [
          "Functional interfaces",
          "Lambda expressions",
          "Predicate, Function and Supplier",
          "Stream API",
          "filter, map and reduce",
          "Optional class",
          "Records and sealed classes",
          "Modern Java programming applications"
        ]
      }
    ]
  },

  "os": {
    modules: [
      {
        title: "Introduction to Operating Systems",
        topics: [
          "Introduction and functions of an operating system",
          "Operating system services",
          "Types of operating systems",
          "Operating system structure",
          "System calls",
          "User mode and kernel mode",
          "Process and thread concepts"
        ]
      },
      {
        title: "Process Scheduling",
        topics: [
          "Process states and process control block",
          "Process creation and termination",
          "CPU scheduling concepts",
          "FCFS scheduling",
          "SJF and SRTF scheduling",
          "Priority scheduling",
          "Round Robin scheduling",
          "Thread scheduling"
        ]
      },
      {
        title: "Memory Management",
        topics: [
          "Memory management concepts",
          "Logical and physical address",
          "Contiguous memory allocation",
          "Paging",
          "Segmentation",
          "Virtual memory",
          "Page replacement algorithms",
          "Demand paging"
        ]
      },
      {
        title: "Storage and File System",
        topics: [
          "File concepts and file attributes",
          "File operations and access methods",
          "Directory structures",
          "File system implementation",
          "Disk structure and disk scheduling",
          "FCFS, SSTF and SCAN disk scheduling",
          "Storage management",
          "File protection"
        ]
      },
      {
        title: "Concurrency and Synchronization",
        topics: [
          "Process cooperation and concurrency",
          "Race conditions",
          "Critical section problem",
          "Mutex locks",
          "Semaphores",
          "Classical synchronization problems",
          "Deadlocks and their conditions",
          "Deadlock prevention and avoidance"
        ]
      },
      {
        title: "Modern Operating Systems",
        topics: [
          "Protection and security",
          "Distributed operating systems",
          "Virtualization concepts",
          "Introduction to Linux",
          "Linux commands and system utilities",
          "Modern operating system concepts",
          "Case studies and practical applications"
        ]
      }
    ]
  },

  "fedf": {
    modules: [
      {
        title: "M1: Version Control and HTML5",
        topics: [
          "Introduction to web development",
          "Git and version control concepts",
          "Git repository and basic commands",
          "GitHub and remote repositories",
          "HTML document structure",
          "HTML5 semantic elements",
          "Forms and input elements",
          "Tables, links and multimedia"
        ]
      },
      {
        title: "M2: CSS and JavaScript",
        topics: [
          "CSS selectors and styling",
          "Box model",
          "Flexbox and Grid",
          "Responsive web design",
          "JavaScript variables and data types",
          "Functions and control statements",
          "DOM manipulation",
          "Events and event handling"
        ]
      },
      {
        title: "M3: React",
        topics: [
          "Introduction to React",
          "Creating React applications",
          "JSX",
          "Functional components",
          "Props and component communication",
          "State and useState",
          "Event handling in React",
          "Rendering lists using map()",
          "Conditional rendering"
        ]
      },
      {
        title: "M4: Advanced React and Back-End with Node.js / Express",
        topics: [
          "React Hooks",
          "useEffect and component lifecycle",
          "React Router",
          "Forms and controlled components",
          "Context API",
          "Introduction to Node.js",
          "Express.js basics",
          "REST API development"
        ]
      },
      {
        title: "M5: Next.js and Full-Stack Development",
        topics: [
          "Introduction to Next.js",
          "Routing and layouts",
          "Server and client components",
          "Data fetching",
          "API routes",
          "Full-stack application development",
          "Connecting front end and back end",
          "Database integration concepts"
        ]
      },
      {
        title: "M6: Production-Ready React",
        topics: [
          "Application optimization",
          "Reusable component design",
          "Error handling",
          "Authentication concepts",
          "Environment variables",
          "Build and deployment",
          "Hosting React applications",
          "Project development and deployment"
        ]
      }
    ]
  }
};


export default subjectSyllabus;
