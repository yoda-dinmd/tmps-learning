// TMPS Design Patterns Question Bank (64 Professor-Grade Questions)
// Categories: "creational", "structural", "behavioral", "comparisons"
// Types: "single" (1 correct answer) | "double" (2 correct answers)

window.TMPS_QUESTIONS = [
  // =========================================================================
  // LAB 1: CREATIONAL DESIGN PATTERNS (16 Questions)
  // =========================================================================
  {
    id: "cr-01",
    category: "creational",
    type: "single",
    pattern: "Singleton",
    prompt: "Examine the following Singleton implementation. What critical issue does it have in a multithreaded environment?",
    code: `public class DatabasePool {
    private static DatabasePool instance;

    private DatabasePool() {}

    public static DatabasePool getInstance() {
        if (instance == null) {
            instance = new DatabasePool();
        }
        return instance;
    }
}`,
    options: [
      "The constructor is private, so getInstance() cannot call new DatabasePool().",
      "Two threads can pass the (instance == null) check simultaneously and create two separate instances.",
      "The instance field must be declared final so it can be lazily initialized.",
      "Lazy initialization is illegal in the Singleton pattern; instances must be eager."
    ],
    correct: [1],
    explanation: "Without synchronization (or a static holder / enum), Thread A and Thread B can both evaluate `instance == null` as true at the same time, resulting in two instances being created. Fix it with double-checked locking (`volatile` + `synchronized`) or an enum/holder idiom."
  },
  {
    id: "cr-02",
    category: "creational",
    type: "double",
    pattern: "Singleton",
    prompt: "Which TWO statements are recognized disadvantages or design drawbacks of the Singleton pattern?",
    options: [
      "It violates the Single Responsibility Principle by managing both its lifecycle and its business logic.",
      "It prevents lazy initialization of expensive resources.",
      "It introduces hidden global state, making unit testing and mocking significantly harder.",
      "It always causes a Cartesian explosion of subclasses.",
      "It cannot implement any interfaces in object-oriented languages."
    ],
    correct: [0, 2],
    explanation: "Singletons violate SRP (controlling instantiation + doing actual work) and act as global state that tightly couples classes and complicates unit testing/mocking. Singletons CAN be lazily initialized and CAN implement interfaces."
  },
  {
    id: "cr-03",
    category: "creational",
    type: "single",
    pattern: "Factory Method",
    prompt: "Which design pattern is demonstrated by the code below?",
    code: `abstract class Dialog {
    public void renderWindow() {
        Button okButton = createButton();
        okButton.render();
    }
    protected abstract Button createButton();
}

class WebDialog extends Dialog {
    protected Button createButton() { return new HtmlButton(); }
}

class DesktopDialog extends Dialog {
    protected Button createButton() { return new NativeButton(); }
}`,
    options: [
      "Abstract Factory",
      "Factory Method",
      "Builder",
      "Strategy"
    ],
    correct: [1],
    explanation: "This is classic Factory Method: the base `Dialog` class defines workflow code (`renderWindow`) that relies on an abstract factory method `createButton()`, deferring concrete instantiation to subclasses (`WebDialog`, `DesktopDialog`)."
  },
  {
    id: "cr-04",
    category: "creational",
    type: "single",
    pattern: "Abstract Factory",
    prompt: "You are building a cross-platform UI toolkit that must render matching themes (DarkTheme: DarkButton, DarkMenu, DarkScrollBar; LightTheme: LightButton, LightMenu, LightScrollBar). You must guarantee components from different themes are never mixed. Which pattern fits best?",
    options: [
      "Factory Method",
      "Prototype",
      "Abstract Factory",
      "Builder"
    ],
    correct: [2],
    explanation: "Abstract Factory is specifically designed to create families of related or dependent objects while guaranteeing consistency across products in the same family."
  },
  {
    id: "cr-05",
    category: "creational",
    type: "double",
    pattern: "Abstract Factory",
    prompt: "Select TWO true statements about the Abstract Factory pattern.",
    options: [
      "It relies primarily on object composition (injecting a factory object) rather than subclassing the client.",
      "Adding a new product type (e.g., Slider) to the family is trivial and requires zero changes to existing factories.",
      "Adding a new product variant/family (e.g., HighContrastFactory) obeys the Open/Closed Principle.",
      "It constructs a single complex object step-by-step and returns it via a build() method.",
      "It guarantees that only one instance of each product can ever exist."
    ],
    correct: [0, 2],
    explanation: "Abstract Factory uses composition (client receives a `GUIFactory`) and makes adding a new family easy (OCP). However, adding a NEW product method to the factory interface forces updates across every concrete factory."
  },
  {
    id: "cr-06",
    category: "creational",
    type: "single",
    pattern: "Builder",
    prompt: "Which creational problem does the code below primarily solve?",
    code: `HttpRequest req = new HttpRequest.Builder("https://api.example.com/orders")
    .method("POST")
    .timeoutMs(5000)
    .header("Authorization", "Bearer xyz")
    .retryCount(3)
    .build();`,
    options: [
      "Restricting the application to a single HttpRequest instance",
      "Avoiding telescoping constructors with many optional parameters while keeping the final object immutable",
      "Allowing incompatible HTTP libraries to work under a single interface",
      "Sharing immutable HttpRequest state across millions of requests to reduce RAM"
    ],
    correct: [1],
    explanation: "The Builder pattern eliminates 'telescoping constructors' (many overloaded constructors with confusing optional arguments) and constructs a clean, often immutable object step-by-step."
  },
  {
    id: "cr-07",
    category: "creational",
    type: "single",
    pattern: "Builder",
    prompt: "In the classic GoF Builder pattern, what is the role of the optional 'Director' class?",
    options: [
      "It clones existing objects from a prototype registry.",
      "It defines the exact order in which building steps are executed to produce common reusable configurations.",
      "It guarantees thread-safe lazy initialization of the Builder.",
      "It translates the Builder interface into an Abstract Factory interface."
    ],
    correct: [1],
    explanation: "The Director encapsulates reusable construction recipes (e.g., `constructSportsCar(builder)`, `constructSUV(builder)`), calling builder steps in a specific sequence while remaining decoupled from the concrete Builder implementation."
  },
  {
    id: "cr-08",
    category: "creational",
    type: "single",
    pattern: "Prototype",
    prompt: "Inspect this Prototype implementation. What subtle bug occurs when `copy.tags.add(\"sale\")` is executed?",
    code: `class Product implements Cloneable {
    String name;
    List<String> tags;

    public Product clone() {
        Product p = new Product();
        p.name = this.name;
        p.tags = this.tags; // <-- look closely!
        return p;
    }
}`,
    options: [
      "A NullPointerException is thrown because tags is private.",
      "Both the original Product and the cloned Product share the same tags list (shallow copy bug).",
      "The clone() method causes infinite recursion and a StackOverflowError.",
      "The Prototype pattern forbids copying mutable collections."
    ],
    correct: [1],
    explanation: "Assigning `p.tags = this.tags` copies only the reference (shallow copy), so mutating `copy.tags` also mutates the original object's list! A deep copy (`new ArrayList<>(this.tags)`) is needed."
  },
  {
    id: "cr-09",
    category: "creational",
    type: "double",
    pattern: "Prototype",
    prompt: "Which TWO scenarios are strong reasons to choose the Prototype pattern?",
    options: [
      "Creating an object from scratch is costly (e.g., heavy DB query or parsing), so cloning a preloaded instance is faster.",
      "You want to copy an existing object without coupling your code to its concrete subclass.",
      "You need to enforce that exactly one instance of a class exists globally.",
      "You want to dynamically wrap an object with extra responsibilities at runtime.",
      "You need to separate an algorithm's skeleton from subclass-defined steps."
    ],
    correct: [0, 1],
    explanation: "Prototype shines when initialization is expensive and when client code holds an interface (`Shape`) and wants an exact copy without knowing its concrete class (`Circle` vs `Polygon`)."
  },
  {
    id: "cr-10",
    category: "creational",
    type: "single",
    pattern: "Object Pool",
    prompt: "Which creational pattern is implemented by the snippet below?",
    code: `class ConnectionManager {
    private final Queue<DbConnection> available = new ArrayDeque<>();
    private final Set<DbConnection> inUse = new HashSet<>();

    public synchronized DbConnection acquire() {
        DbConnection conn = available.isEmpty() ? new DbConnection() : available.poll();
        inUse.add(conn);
        return conn;
    }

    public synchronized void release(DbConnection conn) {
        conn.resetSessionState();
        inUse.remove(conn);
        available.offer(conn);
    }
}`,
    options: [
      "Flyweight",
      "Object Pool",
      "Prototype",
      "Memento"
    ],
    correct: [1],
    explanation: "Object Pool manages a set of expensive, reusable mutable objects (`acquire()` / `release()`), resetting their state before returning them so another client can reuse them safely."
  },
  {
    id: "cr-11",
    category: "creational",
    type: "double",
    pattern: "Object Pool",
    prompt: "When implementing an Object Pool, which TWO pitfalls must you explicitly handle?",
    options: [
      "Forgetting to reset an object's state on release(), leaking previous caller data to the next borrower.",
      "Handling exhaustion when all pooled objects are currently in use (wait, fail fast, or grow up to a max limit).",
      "Double dispatch resolution between pooled objects and visitors.",
      "Preventing subclasses from overriding the template method.",
      "Splitting intrinsic immutable state from extrinsic coordinates."
    ],
    correct: [0, 1],
    explanation: "Dirty state reuse (failing to reset on `release()`) and pool exhaustion/thread contention are the two classic engineering hazards of Object Pooling."
  },
  {
    id: "cr-12",
    category: "creational",
    type: "single",
    pattern: "Factory Method",
    prompt: "What SOLID principle is most directly supported when you refactor a giant `switch(type)` instantiation block into a Factory Method hierarchy?",
    code: `// Before:
if (type.equals("PDF")) return new PdfExporter();
else if (type.equals("CSV")) return new CsvExporter();
// Must edit this method for every new format!`,
    options: [
      "Liskov Substitution Principle",
      "Open/Closed Principle (OCP)",
      "Interface Segregation Principle",
      "Law of Demeter"
    ],
    correct: [1],
    explanation: "Factory Method lets you introduce new product types by adding a new Creator subclass without modifying existing client/creator code — directly adhering to the Open/Closed Principle."
  },
  {
    id: "cr-13",
    category: "creational",
    type: "single",
    pattern: "Singleton",
    prompt: "In Java, why is the `volatile` keyword essential in Double-Checked Locking for a thread-safe Singleton?",
    code: `private static volatile Registry instance;

public static Registry getInstance() {
    if (instance == null) {
        synchronized (Registry.class) {
            if (instance == null) {
                instance = new Registry();
            }
        }
    }
    return instance;
}`,
    options: [
      "It automatically makes every method on Registry synchronized.",
      "It prevents instruction reordering so another thread never observes a half-constructed Registry object.",
      "It forces the garbage collector to never unload the class.",
      "It allows multiple subclasses to override getInstance()."
    ],
    correct: [1],
    explanation: "Without `volatile`, the JVM/CPU may reorder object allocation and reference assignment before the constructor finishes, allowing another thread to see a non-null but partially initialized instance."
  },
  {
    id: "cr-14",
    category: "creational",
    type: "single",
    pattern: "Builder",
    prompt: "Suppose the same step-by-step construction process must produce TWO completely different representations: a `Car` object AND a printed `CarManual` document. Which pattern handles this cleanly?",
    options: [
      "Builder (with two concrete builders: CarBuilder and CarManualBuilder)",
      "Singleton",
      "Prototype",
      "Flyweight"
    ],
    correct: [0],
    explanation: "Unlike Abstract Factory (which creates families of products immediately), Builder lets a single Director run the same steps (`setSeats`, `setEngine`, `setGPS`) against different builders whose final results don't even need a common interface!"
  },
  {
    id: "cr-15",
    category: "creational",
    type: "double",
    pattern: "Creational Overview",
    prompt: "Which TWO creational patterns rely heavily on creating objects WITHOUT calling `new ConcreteClass()` directly in client code by delegating to a polymorphic factory interface or method?",
    options: [
      "Factory Method",
      "Abstract Factory",
      "Adapter",
      "Observer",
      "Decorator"
    ],
    correct: [0, 1],
    explanation: "Both Factory Method and Abstract Factory decouple client code from concrete product classes by delegating instantiation to polymorphic factory methods/objects."
  },
  {
    id: "cr-16",
    category: "creational",
    type: "single",
    pattern: "Prototype",
    prompt: "A game editor lets designers pick preconfigured enemy templates ('FastGoblin', 'ArmoredBoss') by string key and spawn independent copies on the map. Which pattern combination is being used?",
    code: `Enemy boss1 = prototypeRegistry.getByKey("ArmoredBoss").clone();
Enemy boss2 = prototypeRegistry.getByKey("ArmoredBoss").clone();`,
    options: [
      "Prototype with a Prototype Registry",
      "Singleton with Lazy Proxy",
      "Visitor with Composite",
      "Template Method with Iterator"
    ],
    correct: [0],
    explanation: "A Prototype Registry (a map storing pre-built prototype instances keyed by name/criteria) is a standard companion to the Prototype pattern."
  },

  // =========================================================================
  // LAB 2: STRUCTURAL DESIGN PATTERNS (18 Questions)
  // =========================================================================
  {
    id: "st-01",
    category: "structural",
    type: "single",
    pattern: "Adapter",
    prompt: "Which structural pattern is implemented in the code below?",
    code: `interface PaymentProcessor {
    void pay(double usdAmount);
}

class LegacyBankSdk {
    public void sendWireTransfer(int cents, String currencyCode) { /* ... */ }
}

class BankSdkAdapter implements PaymentProcessor {
    private final LegacyBankSdk sdk;
    public BankSdkAdapter(LegacyBankSdk sdk) { this.sdk = sdk; }

    public void pay(double usdAmount) {
        sdk.sendWireTransfer((int) Math.round(usdAmount * 100), "USD");
    }
}`,
    options: [
      "Decorator",
      "Object Adapter",
      "Virtual Proxy",
      "Bridge"
    ],
    correct: [1],
    explanation: "`BankSdkAdapter` wraps an incompatible `LegacyBankSdk` via composition (Object Adapter) and translates `pay(double)` into `sendWireTransfer(int, String)`."
  },
  {
    id: "st-02",
    category: "structural",
    type: "double",
    pattern: "Adapter",
    prompt: "Select TWO accurate differences between an Object Adapter and a Class Adapter.",
    options: [
      "Object Adapter uses composition to wrap the adaptee, whereas Class Adapter uses inheritance.",
      "Object Adapter can adapt an adaptee class AND all of its subclasses at runtime.",
      "Class Adapter works cleanly in Java even when both Target and Adaptee are concrete classes.",
      "Object Adapter must keep the exact same method signatures as the adaptee.",
      "Class Adapter cannot override any behavior of the adaptee."
    ],
    correct: [0, 1],
    explanation: "Object Adapter wraps an Adaptee instance via composition, so it works with any Adaptee subclass and works in single-inheritance languages like Java/C#. Class Adapter requires multiple class inheritance when Target is a class."
  },
  {
    id: "st-03",
    category: "structural",
    type: "single",
    pattern: "Bridge",
    prompt: "Your graphics engine has 4 shapes (`Circle`, `Square`, `Triangle`, `Polygon`) and 4 rendering APIs (`Vulkan`, `OpenGL`, `DirectX`, `Metal`). Currently there are 16 subclasses (`VulkanCircle`, `OpenGLCircle`, ...). Which pattern reduces 16 classes to 8 by separating the two independent hierarchies?",
    options: [
      "Facade",
      "Bridge",
      "Flyweight",
      "Composite"
    ],
    correct: [1],
    explanation: "Bridge solves the $M \\times N$ Cartesian subclass explosion by splitting the class hierarchy into two independent dimensions (`Shape` abstraction and `Renderer` implementation) connected via composition."
  },
  {
    id: "st-04",
    category: "structural",
    type: "single",
    pattern: "Bridge",
    prompt: "Identify the pattern shown here:",
    code: `interface MessageSender {
    void deliver(String title, String body);
}
class EmailSender implements MessageSender { /* ... */ }
class SlackSender implements MessageSender { /* ... */ }

abstract class Notification {
    protected final MessageSender sender;
    protected Notification(MessageSender sender) { this.sender = sender; }
    abstract void send(String text);
}

class UrgentNotification extends Notification {
    public UrgentNotification(MessageSender s) { super(s); }
    void send(String text) { sender.deliver("[URGENT]", text.toUpperCase()); }
}`,
    options: [
      "Bridge",
      "Decorator",
      "Chain of Responsibility",
      "Facade"
    ],
    correct: [0],
    explanation: "There are two independent hierarchies that can grow separately: Notification types (`UrgentNotification`, `DigestNotification`) and delivery channels (`EmailSender`, `SlackSender`), linked by the `sender` bridge reference."
  },
  {
    id: "st-05",
    category: "structural",
    type: "single",
    pattern: "Composite",
    prompt: "What design pattern allows `calculatePrice()` to work uniformly on both a single `Product` and a nested `Box` containing other boxes and products?",
    code: `interface OrderItem {
    double getPrice();
}

class Product implements OrderItem {
    private final double price;
    public double getPrice() { return price; }
}

class Box implements OrderItem {
    private final List<OrderItem> children = new ArrayList<>();
    public void add(OrderItem item) { children.add(item); }
    public double getPrice() {
        return children.stream().mapToDouble(OrderItem::getPrice).sum();
    }
}`,
    options: [
      "Decorator",
      "Composite",
      "Iterator",
      "Flyweight"
    ],
    correct: [1],
    explanation: "Composite models part-whole tree structures where both Leaves (`Product`) and Composites (`Box`) share a common `Component` interface (`OrderItem`) so clients treat them identically."
  },
  {
    id: "st-06",
    category: "structural",
    type: "double",
    pattern: "Composite",
    prompt: "Which TWO statements are true regarding the Composite pattern?",
    options: [
      "Clients can run operations recursively over an entire tree without checking whether a node is a Leaf or a Composite.",
      "It can sometimes make the Component interface overly general if Leaves do not support child-management methods like add() or remove().",
      "A Composite object can only hold a single wrapped Component at a time.",
      "It requires every Leaf to know the global root of the tree.",
      "It is strictly a Creational pattern for cloning trees."
    ],
    correct: [0, 1],
    explanation: "Composite enables uniform recursive traversal, and its classic design trade-off (transparency vs. safety) is whether `add()/remove()` belong on the base `Component` interface (making leaves throw UnsupportedOperationException) or only on `Composite`."
  },
  {
    id: "st-07",
    category: "structural",
    type: "single",
    pattern: "Decorator",
    prompt: "Look at how these objects are stacked at runtime. Which pattern is used?",
    code: `DataSource source =
    new EncryptionDecorator(
        new CompressionDecorator(
            new FileDataSource("grades.dat")));

source.writeData(sensitiveReport);`,
    options: [
      "Facade",
      "Decorator",
      "Builder",
      "Bridge"
    ],
    correct: [1],
    explanation: "Stacking multiple wrappers that all implement the same `DataSource` interface to dynamically layer extra behaviors (compression + encryption) is the hallmark of the Decorator pattern (just like Java's `BufferedInputStream(new GZIPInputStream(new FileInputStream(...)))`)."
  },
  {
    id: "st-08",
    category: "structural",
    type: "double",
    pattern: "Decorator",
    prompt: "Which TWO statements accurately describe the Decorator pattern?",
    options: [
      "Every decorator implements the exact same interface as the object it wraps.",
      "The order in which decorators are stacked can change the final behavior (e.g., encrypt-then-compress vs compress-then-encrypt).",
      "Decorator changes the wrapped object's interface into a completely different interface.",
      "It is trivial to remove a specific decorator from the middle of a deep wrapper stack.",
      "Decorator relies strictly on compile-time static inheritance."
    ],
    correct: [0, 1],
    explanation: "Decorators preserve the component interface so they can be nested arbitrarily, and stacking order matters (e.g., compressing encrypted data yields poor compression!). Removing a middle wrapper from a stack is actually a known drawback."
  },
  {
    id: "st-09",
    category: "structural",
    type: "single",
    pattern: "Facade",
    prompt: "Which pattern is represented by `HomeTheaterController` below?",
    code: `class HomeTheaterController {
    private Amplifier amp;
    private Projector projector;
    private Screen screen;
    private Lights lights;

    public void watchMovie(String title) {
        lights.dim(10);
        screen.down();
        projector.on();
        projector.wideScreenMode();
        amp.on();
        amp.setSurroundSound();
        amp.play(title);
    }
}`,
    options: [
      "Mediator",
      "Facade",
      "Adapter",
      "Proxy"
    ],
    correct: [1],
    explanation: "Facade provides a single high-level simplified entry point (`watchMovie`) over a complex subsystem (`Amplifier`, `Projector`, `Screen`, `Lights`). Unlike Mediator, the subsystem objects don't communicate back through the Facade."
  },
  {
    id: "st-10",
    category: "structural",
    type: "single",
    pattern: "Facade",
    prompt: "Does applying the Facade pattern forbid client code from calling the underlying subsystem classes directly when advanced features are needed?",
    options: [
      "Yes — Facade must strictly block all direct access to subsystem classes.",
      "No — Facade offers a convenient default interface, while subsystem classes can still be used directly if needed.",
      "Yes — Facade deletes the subsystem classes at compile time.",
      "Only if the Facade is also a Singleton."
    ],
    correct: [1],
    explanation: "Facade simplifies common use cases without trapping power users — clients can still access subsystem classes directly unless you intentionally hide them behind module visibility."
  },
  {
    id: "st-11",
    category: "structural",
    type: "single",
    pattern: "Flyweight",
    prompt: "A forest simulation renders 2,000,000 trees and runs out of RAM. Each tree stores `(x, y, age, mesh3D, barkTexture, leafColor)`. Which split correctly applies the Flyweight pattern?",
    options: [
      "Intrinsic (shared): x, y, age | Extrinsic (unique per tree): mesh3D, barkTexture, leafColor",
      "Intrinsic (shared): mesh3D, barkTexture, leafColor | Extrinsic (unique per tree): x, y, age",
      "Make the entire Forest a Singleton so only 1 tree exists",
      "Store all 6 fields inside a FlyweightFactory map keyed by (x, y)"
    ],
    correct: [1],
    explanation: "Flyweight shares heavy, repeating, immutable **intrinsic** state (`mesh3D`, `barkTexture`, `leafColor`) inside cached `TreeType` objects, while unique **extrinsic** state (`x, y, age`) stays outside and is passed to `draw(x, y)`."
  },
  {
    id: "st-12",
    category: "structural",
    type: "double",
    pattern: "Flyweight",
    prompt: "Select TWO essential requirements or properties of the Flyweight pattern.",
    options: [
      "Intrinsic state stored inside a Flyweight object must be immutable.",
      "Flyweight objects are typically obtained through a Factory that caches and reuses existing instances.",
      "Flyweight eliminates CPU usage at the expense of doubling RAM consumption.",
      "Flyweight objects hold mutable per-user session tokens inside the shared object.",
      "Flyweight always wraps a single legacy API to translate its method signatures."
    ],
    correct: [0, 1],
    explanation: "Because a Flyweight instance is shared by thousands of contexts, its intrinsic state MUST be immutable, and a FlyweightFactory manages the cache pool. It trades a bit of CPU/complexity to drastically **save RAM**."
  },
  {
    id: "st-13",
    category: "structural",
    type: "single",
    pattern: "Proxy",
    prompt: "Identify the exact pattern AND variant implemented below:",
    code: `interface VideoLibrary {
    Video downloadVideo(String id);
}

class CachedVideoService implements VideoLibrary {
    private final RealVideoService service;
    private final Map<String, Video> cache = new HashMap<>();

    public CachedVideoService(RealVideoService service) {
        this.service = service;
    }

    public Video downloadVideo(String id) {
        return cache.computeIfAbsent(id, service::downloadVideo);
    }
}`,
    options: [
      "Caching Proxy",
      "Object Adapter",
      "Flyweight Factory",
      "Memento Caretaker"
    ],
    correct: [0],
    explanation: "`CachedVideoService` implements the exact same `VideoLibrary` interface as `RealVideoService` and intercepts calls to return cached results before hitting the real service — a classic Caching Proxy."
  },
  {
    id: "st-14",
    category: "structural",
    type: "double",
    pattern: "Proxy",
    prompt: "Which TWO are classic, well-defined types of the Proxy pattern?",
    options: [
      "Virtual Proxy — delays instantiating a heavy real object until its method is actually called (lazy loading).",
      "Protection Proxy — checks caller permissions or authentication before forwarding requests.",
      "Recursive Proxy — organizes leaf and container objects into a part-whole tree.",
      "Factory Proxy — creates families of matching UI widgets.",
      "Snapshot Proxy — serializes an object's private state for undo history."
    ],
    correct: [0, 1],
    explanation: "Virtual (lazy), Protection (access control), Remote (RPC stub), Caching, and Logging/Smart Reference proxies are the canonical Proxy variants."
  },
  {
    id: "st-15",
    category: "structural",
    type: "single",
    pattern: "Proxy",
    prompt: "A document editor opens a 500-page file containing 200 high-resolution images. Loading all images immediately takes 15 seconds, even though the user only views page 1. Which pattern solves this without changing how the editor interacts with `Image` objects?",
    options: [
      "Virtual Proxy",
      "Facade",
      "Bridge",
      "Abstract Factory"
    ],
    correct: [0],
    explanation: "A Virtual Proxy (`ImageProxy`) implements `Image`, shows lightweight dimensions/placeholder immediately, and only loads the heavy `HighResImage` from disk when `draw()` is actually called on a visible page."
  },
  {
    id: "st-16",
    category: "structural",
    type: "single",
    pattern: "Flyweight",
    prompt: "In Java, `Integer.valueOf(42) == Integer.valueOf(42)` evaluates to `true` because values from -128 to 127 are cached and reused as immutable objects. Which design pattern is the JVM using here?",
    options: [
      "Prototype",
      "Flyweight",
      "Object Pool",
      "Singleton"
    ],
    correct: [1],
    explanation: "Caching immutable value objects by key (`Integer.valueOf`, `String` interning) to share memory across the whole runtime is a textbook real-world example of Flyweight."
  },
  {
    id: "st-17",
    category: "structural",
    type: "single",
    pattern: "Decorator",
    prompt: "Look at the code below. What happens if `CoffeeDecorator` forgets to delegate to `wrapped.cost()`?",
    code: `abstract class CoffeeDecorator implements Coffee {
    protected final Coffee wrapped;
    CoffeeDecorator(Coffee wrapped) { this.wrapped = wrapped; }
}
class MilkDecorator extends CoffeeDecorator {
    MilkDecorator(Coffee c) { super(c); }
    public double cost() { return 0.50; } // <-- bug!
}`,
    options: [
      "It breaks decoration stacking: the base coffee and all inner decorators' costs are completely ignored.",
      "It automatically converts the Decorator into a Composite.",
      "It causes infinite recursion.",
      "Nothing — CoffeeDecorator automatically adds wrapped.cost() after return."
    ],
    correct: [0],
    explanation: "Decorators must delegate to `wrapped.cost()` (e.g., `return wrapped.cost() + 0.50;`); otherwise the wrapper silently discards the behavior of every layer beneath it!"
  },
  {
    id: "st-18",
    category: "structural",
    type: "double",
    pattern: "Structural Overview",
    prompt: "Which TWO structural patterns preserve the EXACT same interface as the object they wrap?",
    options: [
      "Decorator",
      "Proxy",
      "Adapter",
      "Facade",
      "Bridge"
    ],
    correct: [0, 1],
    explanation: "Both Decorator and Proxy implement the same interface as the wrapped service (transparent to clients). Adapter translates to a DIFFERENT interface, and Facade introduces a NEW simplified interface."
  },

  // =========================================================================
  // LAB 3: BEHAVIORAL DESIGN PATTERNS (20 Questions)
  // =========================================================================
  {
    id: "bh-01",
    category: "behavioral",
    type: "single",
    pattern: "Chain of Responsibility",
    prompt: "Which behavioral pattern is implemented in this HTTP request pipeline?",
    code: `abstract class Middleware {
    private Middleware next;
    public Middleware linkWith(Middleware next) {
        this.next = next;
        return next;
    }
    public boolean check(HttpRequest req) {
        if (next == null) return true;
        return next.check(req);
    }
}

class RateLimitMiddleware extends Middleware {
    public boolean check(HttpRequest req) {
        if (req.requestsPerMin() > 100) return false; // short-circuit!
        return super.check(req);
    }
}`,
    options: [
      "Template Method",
      "Chain of Responsibility",
      "Observer",
      "Mediator"
    ],
    correct: [1],
    explanation: "Each `Middleware` node inspects the request and either short-circuits/handles it or delegates to `next.check(req)` — classic Chain of Responsibility."
  },
  {
    id: "bh-02",
    category: "behavioral",
    type: "double",
    pattern: "Command",
    prompt: "Which TWO capabilities become easy to implement once user actions are modeled with the Command pattern?",
    options: [
      "Undo / Redo history stacks by storing executed command objects.",
      "Queuing, scheduling, or logging requests to execute later or on a worker thread.",
      "Preventing a class from ever having more than one instance.",
      "Eliminating all memory overhead of fine-grained particle objects.",
      "Converting an XML interface into a JSON interface."
    ],
    correct: [0, 1],
    explanation: "Reifying a request into a standalone `Command` object lets you store it in history (Undo/Redo), serialize/log it, batch it into macros, or place it in an execution queue."
  },
  {
    id: "bh-03",
    category: "behavioral",
    type: "single",
    pattern: "Command",
    prompt: "In the Command pattern, which participant actually performs the underlying business work (e.g., modifying the text buffer or turning on the physical light)?",
    options: [
      "Invoker",
      "Receiver",
      "Caretaker",
      "Mediator"
    ],
    correct: [1],
    explanation: "The **Invoker** triggers `command.execute()`, the **Command** binds an action with arguments, and the **Receiver** performs the actual business operation."
  },
  {
    id: "bh-04",
    category: "behavioral",
    type: "single",
    pattern: "Interpreter",
    prompt: "Identify the pattern demonstrated by this boolean expression evaluator:",
    code: `interface BoolExpr {
    boolean interpret(Map<String, Boolean> ctx);
}
class VarExpr implements BoolExpr {
    String name;
    public boolean interpret(Map<String, Boolean> ctx) { return ctx.get(name); }
}
class AndExpr implements BoolExpr {
    BoolExpr left, right;
    public boolean interpret(Map<String, Boolean> ctx) {
        return left.interpret(ctx) && right.interpret(ctx);
    }
}`,
    options: [
      "Strategy",
      "Interpreter",
      "Visitor",
      "Template Method"
    ],
    correct: [1],
    explanation: "Interpreter represents grammar rules as Terminal (`VarExpr`) and Non-Terminal (`AndExpr`) AST nodes, recursively evaluating them via `interpret(ctx)`."
  },
  {
    id: "bh-05",
    category: "behavioral",
    type: "single",
    pattern: "Iterator",
    prompt: "You built a custom Red-Black Tree collection and want callers to traverse it in-order, pre-order, or breadth-first without exposing internal `TreeNode` pointers. Which pattern should you implement?",
    options: [
      "Memento",
      "Iterator",
      "Adapter",
      "State"
    ],
    correct: [1],
    explanation: "Iterator encapsulates traversal logic (`hasNext()`, `next()`) outside the collection, hiding internal structure and enabling multiple independent traversal orders over the same collection."
  },
  {
    id: "bh-06",
    category: "behavioral",
    type: "single",
    pattern: "Mediator",
    prompt: "A complex checkout form has 8 UI widgets (Country dropdown, Tax field, Coupon input, Shipping options, Pay button) that currently hold direct references to each other, creating spaghetti coupling. Which pattern centralizes their interactions?",
    options: [
      "Mediator",
      "Bridge",
      "Decorator",
      "Iterator"
    ],
    correct: [0],
    explanation: "Mediator replaces $N$-to-$N$ direct widget references with a single central hub (`CheckoutDialogMediator`) so widgets only notify the mediator and stay reusable and decoupled."
  },
  {
    id: "bh-07",
    category: "behavioral",
    type: "single",
    pattern: "Mediator",
    prompt: "What is the most common architectural risk when using the Mediator pattern in a large application?",
    options: [
      "It forces all colleague objects to share the exact same interface.",
      "The Mediator can gradually accumulate too much logic and evolve into a monolithic 'God Object'.",
      "It makes it impossible for colleagues to communicate asynchronously.",
      "It always violates encapsulation by exposing private fields to external clients."
    ],
    correct: [1],
    explanation: "Because every interaction routes through the Mediator, poor decomposition can turn the Mediator into an unmaintainable God Object."
  },
  {
    id: "bh-08",
    category: "behavioral",
    type: "single",
    pattern: "Memento",
    prompt: "Which participant in the Memento pattern stores the history stack of snapshots and decides WHEN to save or restore, while NEVER inspecting or mutating a snapshot's contents?",
    code: `class History {
    private final Deque<EditorMemento> stack = new ArrayDeque<>();
    public void push(EditorMemento m) { stack.push(m); }
    public EditorMemento pop()        { return stack.pop(); }
}`,
    options: [
      "Originator",
      "Caretaker",
      "Invoker",
      "Observer"
    ],
    correct: [1],
    explanation: "The **Originator** creates and restores from Mementos; the **Memento** holds the immutable snapshot; the **Caretaker** (`History`) manages the stack without peeking inside the Memento, preserving encapsulation."
  },
  {
    id: "bh-09",
    category: "behavioral",
    type: "double",
    pattern: "Memento",
    prompt: "Select TWO true statements about the Memento pattern.",
    options: [
      "Its primary goal is saving and restoring an object's internal state WITHOUT violating encapsulation.",
      "Storing frequent full snapshots of large objects can lead to high memory consumption.",
      "The Caretaker is responsible for directly modifying fields inside the Memento before restoration.",
      "Memento is a structural pattern that wraps legacy interfaces.",
      "Memento requires double dispatch via accept() and visit()."
    ],
    correct: [0, 1],
    explanation: "Memento protects encapsulation by making snapshots opaque to the Caretaker, and its main trade-off is RAM usage when snapshots are large or frequent."
  },
  {
    id: "bh-10",
    category: "behavioral",
    type: "single",
    pattern: "Observer",
    prompt: "Identify the pattern shown below:",
    code: `class TemperatureSensor {
    private final List<SensorListener> listeners = new ArrayList<>();

    public void subscribe(SensorListener l)   { listeners.add(l); }
    public void unsubscribe(SensorListener l) { listeners.remove(l); }

    public void setTemperature(double celsius) {
        for (SensorListener l : listeners) {
            l.onTemperatureChanged(celsius);
        }
    }
}`,
    options: [
      "Chain of Responsibility",
      "Observer",
      "Mediator",
      "Command"
    ],
    correct: [1],
    explanation: "One-to-many subscription (`subscribe` / `unsubscribe`) where the Subject notifies all registered listeners automatically upon state change is the Observer pattern."
  },
  {
    id: "bh-11",
    category: "behavioral",
    type: "double",
    pattern: "Observer",
    prompt: "Which TWO issues are well-known pitfalls of the Observer pattern?",
    options: [
      "Memory leaks ('Lapsed Listener' problem) if subscribers are never unsubscribed from a long-lived Subject.",
      "Subscribers are typically notified in an unpredictable order, and cascading updates can be hard to debug.",
      "A Subject can notify at most one Observer at a time.",
      "Observers cannot be added or removed at runtime.",
      "It requires inheritance instead of composition."
    ],
    correct: [0, 1],
    explanation: "Forgetting to detach observers keeps them strongly referenced by the Subject (memory leak), and chains of reactive notifications can trigger surprising ordering bugs or infinite update loops."
  },
  {
    id: "bh-12",
    category: "behavioral",
    type: "single",
    pattern: "State",
    prompt: "Look closely at the code below. Why is this the **State** pattern rather than the **Strategy** pattern?",
    code: `class DraftState implements DocState {
    public void publish(Document doc) {
        doc.setState(new ModerationState());
    }
}
class ModerationState implements DocState {
    public void publish(Document doc) {
        if (doc.isApprovedByAdmin()) {
            doc.setState(new PublishedState());
        }
    }
}`,
    options: [
      "Because it uses an interface instead of an abstract class.",
      "Because concrete states represent lifecycle phases that know about successor states and trigger transitions on the Context.",
      "Because the Context is a Singleton.",
      "Because Strategy cannot take a Context parameter."
    ],
    correct: [1],
    explanation: "State and Strategy share almost the exact same UML class diagram! The decisive clue here is that states are aware of each other and transition the Context (`doc.setState(...)`) across a lifecycle."
  },
  {
    id: "bh-13",
    category: "behavioral",
    type: "single",
    pattern: "Strategy",
    prompt: "A navigation app lets the user switch between 'Fastest Car Route', 'Scenic Bike Route', and 'Public Transit' at runtime. Each routing algorithm is completely independent and unaware of the others. Which pattern is ideal?",
    options: [
      "Strategy",
      "State",
      "Template Method",
      "Chain of Responsibility"
    ],
    correct: [0],
    explanation: "Strategy encapsulates a family of independent, interchangeable algorithms that the client selects and swaps dynamically via composition."
  },
  {
    id: "bh-14",
    category: "behavioral",
    type: "single",
    pattern: "Template Method",
    prompt: "Which behavioral pattern is implemented below, and why is `generateReport()` marked `final`?",
    code: `abstract class ReportGenerator {
    public final void generateReport() {
        fetchData();
        formatBody();
        if (includeFooter()) {
            addFooter();
        }
    }
    protected abstract void fetchData();
    protected abstract void formatBody();
    protected boolean includeFooter() { return true; } // hook
    private void addFooter() { /* standard footer */ }
}`,
    options: [
      "Strategy — `final` ensures only one strategy exists in memory.",
      "Template Method — `final` locks the algorithm skeleton so subclasses customize steps without breaking the required sequence.",
      "Builder — `final` guarantees the report is immutable.",
      "Visitor — `final` enables double dispatch."
    ],
    correct: [1],
    explanation: "Template Method defines the invariant algorithm skeleton in a `final` base method, deferring variable steps to `abstract` methods and optional `hook` methods (`includeFooter()`)."
  },
  {
    id: "bh-15",
    category: "behavioral",
    type: "single",
    pattern: "Template Method",
    prompt: "The 'Hollywood Principle' ('Don't call us, we'll call you') is most closely associated with which pattern?",
    options: [
      "Template Method",
      "Flyweight",
      "Adapter",
      "Prototype"
    ],
    correct: [0],
    explanation: "In Template Method, the high-level abstract base class controls the execution flow and calls down into subclass methods when needed — the classic Hollywood Principle."
  },
  {
    id: "bh-16",
    category: "behavioral",
    type: "single",
    pattern: "Visitor",
    prompt: "Which mechanism is demonstrated by `accept` calling `v.visitCircle(this)` in the snippet below?",
    code: `interface Shape {
    void accept(ShapeVisitor v);
}
class Circle implements Shape {
    public void accept(ShapeVisitor v) {
        v.visitCircle(this);
    }
}
class AreaCalculator implements ShapeVisitor {
    public void visitCircle(Circle c) { /* pi * r^2 */ }
    public void visitRect(Rect r)     { /* w * h */ }
}`,
    options: [
      "Lazy initialization (Virtual Proxy)",
      "Double Dispatch (Visitor pattern)",
      "Shallow cloning (Prototype pattern)",
      "Event bubbling (Chain of Responsibility)"
    ],
    correct: [1],
    explanation: "Because languages like Java/C# dispatch overloaded method parameters statically at compile time, Visitor uses **Double Dispatch**: first virtual dispatch on `shape.accept(v)`, then `v.visitCircle(this)` where `this` has the exact concrete type `Circle`!"
  },
  {
    id: "bh-17",
    category: "behavioral",
    type: "double",
    pattern: "Visitor",
    prompt: "Which TWO statements accurately capture the classic trade-off of the Visitor pattern?",
    options: [
      "Adding a NEW operation across all element types is easy (just add one new Visitor class).",
      "Adding a NEW element class (e.g., Triangle) is painful because you must update the Visitor interface and every existing Visitor implementation.",
      "Adding a new element class is effortless and requires zero changes to existing Visitors.",
      "Visitor eliminates the need for elements to expose an accept() method.",
      "Visitor is ideal when your element class hierarchy changes every week."
    ],
    correct: [0, 1],
    explanation: "Visitor is best when your element hierarchy is **stable** (rarely adds new classes) but you frequently add **new operations** (e.g., AST type-checking, pretty-printing, code generation, optimization)."
  },
  {
    id: "bh-18",
    category: "behavioral",
    type: "single",
    pattern: "Chain of Responsibility",
    prompt: "In a technical support ticketing system, Level 1 handles password resets, Level 2 handles billing bugs, and Level 3 handles server outages. If a ticket cannot be handled at the current tier, it escalates upward. What risk exists if no catch-all handler is placed at the end of the chain?",
    options: [
      "A request may fall off the end of the chain without ever being handled.",
      "The compiler will refuse to compile the chain.",
      "Every handler in the chain will automatically become a Singleton.",
      "The chain will automatically turn into a Circular Iterator."
    ],
    correct: [0],
    explanation: "A classic drawback of Chain of Responsibility is that receipt/handling is not guaranteed — a request can reach `next == null` unhandled unless you add a default fallback handler."
  },
  {
    id: "bh-19",
    category: "behavioral",
    type: "single",
    pattern: "State",
    prompt: "A vending machine class has 5 methods (`insertCoin`, `selectItem`, `dispense`, `refund`, `restock`), and every single method contains a 6-branch `switch(currentState)` statement. Refactoring this eliminates all those switches by moving each state's behavior into its own class. Which pattern is this?",
    options: [
      "State",
      "Facade",
      "Memento",
      "Interpreter"
    ],
    correct: [0],
    explanation: "Replacing duplicated state-checking conditionals across an object's methods with polymorphic State classes is the textbook motivation for the State pattern."
  },
  {
    id: "bh-20",
    category: "behavioral",
    type: "double",
    pattern: "Behavioral Overview",
    prompt: "Which TWO behavioral patterns decouple the **sender** of a request from its **receiver(s)**?",
    options: [
      "Command",
      "Chain of Responsibility",
      "Flyweight",
      "Builder",
      "Singleton"
    ],
    correct: [0, 1],
    explanation: "Command decouples Invoker from Receiver via a command object, and Chain of Responsibility decouples the sender from whichever handler in the chain ultimately processes the request (Observer and Mediator also decouple senders/receivers!)."
  },

  // =========================================================================
  // CROSS-PATTERN COMPARISONS & PROFESSOR'S TRAPS (10 Questions)
  // =========================================================================
  {
    id: "cp-01",
    category: "comparisons",
    type: "double",
    pattern: "Decorator vs Proxy",
    prompt: "Decorator and Proxy have nearly identical class diagrams (both wrap a Service with the same interface). Select TWO accurate distinctions between them.",
    options: [
      "Decorator's intent is adding/layering extra responsibilities, typically composed explicitly by the client.",
      "Proxy's intent is controlling access (lazy init, auth, caching, remote), and the Proxy often manages the real service's lifecycle itself.",
      "Proxy changes the service's interface, whereas Decorator keeps the same interface.",
      "Decorator can only wrap an object once, whereas Proxy can be stacked 10 times.",
      "Proxy is a Behavioral pattern, whereas Decorator is Creational."
    ],
    correct: [0, 1],
    explanation: "Both are Structural and keep the same interface! The difference is **intent & lifecycle**: clients compose Decorators to layer features, whereas Proxies stand in to control access and often instantiate/manage the real service lazily."
  },
  {
    id: "cp-02",
    category: "comparisons",
    type: "single",
    pattern: "Adapter vs Bridge",
    prompt: "How do Adapter and Bridge differ in terms of **timing and intent** during software design?",
    options: [
      "Adapter is usually applied retroactively to make existing incompatible interfaces work together; Bridge is designed upfront to let an abstraction and implementation evolve independently.",
      "Bridge is applied retroactively to wrap legacy libraries; Adapter is designed upfront to prevent M×N subclasses.",
      "Adapter always uses inheritance; Bridge always uses static methods.",
      "There is no difference — they are aliases for the exact same pattern."
    ],
    correct: [0],
    explanation: "Classic exam question! Bridge is a proactive architectural decision to split two orthogonal axes of change; Adapter is usually a retroactive fix to integrate existing incompatible code."
  },
  {
    id: "cp-03",
    category: "comparisons",
    type: "single",
    pattern: "Strategy vs Template Method",
    prompt: "Which statement best contrasts **Strategy** and **Template Method**?",
    options: [
      "Strategy uses composition to swap an entire algorithm at runtime; Template Method uses inheritance to let subclasses override specific steps of a fixed skeleton.",
      "Template Method swaps entire algorithms at runtime via setters; Strategy uses static inheritance.",
      "Strategy is a Structural pattern; Template Method is a Creational pattern.",
      "Template Method cannot share common code between subclasses; Strategy does."
    ],
    correct: [0],
    explanation: "Strategy = composition + runtime swap of the whole algorithm. Template Method = inheritance + compile-time customization of individual steps inside a fixed base skeleton."
  },
  {
    id: "cp-04",
    category: "comparisons",
    type: "single",
    pattern: "Factory Method vs Abstract Factory",
    prompt: "How can you immediately tell **Abstract Factory** apart from **Factory Method** in a code snippet?",
    code: `interface CloudFactory {
    ComputeInstance createCompute();
    ObjectStorage createStorage();
    LoadBalancer createLoadBalancer();
}`,
    options: [
      "Abstract Factory exposes multiple creation methods to produce a compatible family of products via composition, whereas Factory Method is a single overridable method in a Creator subclass.",
      "Factory Method always returns a Singleton; Abstract Factory returns Prototypes.",
      "Abstract Factory uses private constructors exclusively; Factory Method does not.",
      "Factory Method can only be written in Python or JavaScript."
    ],
    correct: [0],
    explanation: "Multiple `createX()`, `createY()`, `createZ()` methods producing a cohesive family (AWS vs GCP vs Azure) injected into clients via composition = Abstract Factory!"
  },
  {
    id: "cp-05",
    category: "comparisons",
    type: "double",
    pattern: "Multi-Pattern Code Analysis",
    prompt: "Examine this text editor undo system. Which TWO design patterns are working together here?",
    code: `class DeleteCommand implements Command {
    private final TextEditor editor;
    private EditorSnapshot snapshot;

    public void execute() {
        snapshot = editor.createSnapshot(); // opaque immutable state
        editor.deleteSelection();
    }
    public void undo() {
        editor.restore(snapshot);
    }
}`,
    options: [
      "Command",
      "Memento",
      "Flyweight",
      "Bridge",
      "Visitor"
    ],
    correct: [0, 1],
    explanation: "Command + Memento is one of the most famous GoF combinations! `DeleteCommand` encapsulates the executable action (Command), while `EditorSnapshot` captures/restores the editor's private state safely (Memento)."
  },
  {
    id: "cp-06",
    category: "comparisons",
    type: "single",
    pattern: "Composite vs Decorator",
    prompt: "Both Composite and Decorator rely on recursive composition through a shared `Component` interface. What is the key structural difference?",
    options: [
      "Composite holds a collection of MANY children to form a tree and aggregate results; Decorator wraps ONE component to add extra responsibilities.",
      "Decorator holds a list of children; Composite wraps exactly one object.",
      "Composite changes the interface of its children; Decorator does not.",
      "Decorator is Behavioral; Composite is Structural."
    ],
    correct: [0],
    explanation: "Think of Decorator as a 'degenerate Composite with only one child' — except its intent is enhancing behavior rather than aggregating a part-whole tree."
  },
  {
    id: "cp-07",
    category: "comparisons",
    type: "single",
    pattern: "Observer vs Mediator",
    prompt: "Compare how **Observer** and **Mediator** manage object communication:",
    options: [
      "Observer establishes dynamic one-to-many pub/sub notifications; Mediator centralizes complex many-to-many coordination between peer components into a single hub.",
      "Mediator only supports one-way broadcast notifications; Observer requires every subscriber to talk directly to every other subscriber.",
      "Observer is only used for databases; Mediator is only used for networking.",
      "Mediator eliminates all dependencies by making every class a Singleton."
    ],
    correct: [0],
    explanation: "Observer spreads notifications outward (`1 → N`) so subscribers react independently. Mediator coordinates bi-directional rules among interdependent colleagues (`N ↔ Hub ↔ N`)."
  },
  {
    id: "cp-08",
    category: "comparisons",
    type: "double",
    pattern: "Multi-Pattern Code Analysis",
    prompt: "Look at how this UI document tree exports itself to PDF without bloating every widget class with PDF code. Which TWO patterns are combined?",
    code: `interface UiNode {
    void accept(ExportVisitor v);
}
class Panel implements UiNode {
    private List<UiNode> children = new ArrayList<>();
    public void accept(ExportVisitor v) {
        v.visitPanel(this);
        for (UiNode child : children) child.accept(v);
    }
}
class TextLabel implements UiNode {
    public void accept(ExportVisitor v) { v.visitTextLabel(this); }
}`,
    options: [
      "Composite",
      "Visitor",
      "Facade",
      "Proxy",
      "Prototype"
    ],
    correct: [0, 1],
    explanation: "`Panel` + `TextLabel` implementing `UiNode` with recursive `children` is **Composite**, and `accept(ExportVisitor)` / `visitPanel` / `visitTextLabel` is **Visitor** operating cleanly over the Composite tree!"
  },
  {
    id: "cp-09",
    category: "comparisons",
    type: "single",
    pattern: "Chain of Responsibility vs Decorator",
    prompt: "Both Chain of Responsibility and Decorator link objects in a chain. What is the decisive behavioral difference?",
    options: [
      "In Chain of Responsibility, any handler can decide to stop/short-circuit propagation; in Decorator, every wrapper typically adds behavior without breaking the chain's contract.",
      "Chain of Responsibility cannot be configured at runtime; Decorator can.",
      "Decorator is Behavioral; Chain of Responsibility is Structural.",
      "Chain of Responsibility wraps legacy incompatible interfaces; Decorator does not."
    ],
    correct: [0],
    explanation: "Chain of Responsibility handlers evaluate whether to handle the request or stop it (e.g., auth failure returns 401 immediately), whereas Decorators extend a core object's behavior transparently."
  },
  {
    id: "cp-10",
    category: "comparisons",
    type: "double",
    pattern: "Singleton vs Flyweight vs Object Pool",
    prompt: "Which TWO statements accurately distinguish **Singleton**, **Flyweight**, and **Object Pool**?",
    options: [
      "Singleton guarantees strictly ONE instance; Flyweight caches MANY immutable shared instances keyed by intrinsic state.",
      "Object Pool lends out mutable objects exclusively (`acquire`/`release`) so two threads don't mutate the same resource simultaneously, unlike Flyweight which shares immutable objects concurrently.",
      "Flyweight and Object Pool are both Behavioral patterns.",
      "Singleton objects must always be immutable, whereas Flyweight objects are always mutable.",
      "Object Pool guarantees only one object can ever exist in memory."
    ],
    correct: [0, 1],
    explanation: "Nail this trio! Singleton = 1 global instance. Flyweight = many **immutable** objects shared concurrently to save RAM. Object Pool = bounded pool of **mutable** objects checked out exclusively and reset on return."
  }
];
