# TMPS — Design Patterns 1-Hour Study Guide

A focused, exam-ready crash course covering all **24 design patterns** from the **Tehnici și Metode de Proiectare Software (TMPS)** labs (Creational, Structural, and Behavioral), paired with an interactive multiple-choice quiz.

> **Interactive Quiz:** Open [`quiz/index.html`](quiz/index.html) locally or via your deployed **GitHub Pages** URL once pushed.

---

## 60-Minute Study Plan

| Time | Focus | Goal |
| :--- | :--- | :--- |
| **00–05 min** | Master Cheat Table | Map every pattern name to its category & one-line trigger. |
| **05–15 min** | Lab 1: Creational (6) | Nail *how* objects are instantiated and when each shines. |
| **15–28 min** | Lab 2: Structural (7) | Master the "wrappers" (Adapter, Decorator, Proxy, Facade, Bridge). |
| **28–45 min** | Lab 3: Behavioral (11) | Understand communication, delegation, and state/algorithm swaps. |
| **45–50 min** | Exam Traps & Comparisons | Drill the look-alike pairs professors love to ask about. |
| **50–60 min** | Interactive Quiz | Run a timed quiz in `quiz/index.html` and retry missed questions. |

---

## Master Cheat Table (All 24 Patterns)

| # | Pattern | Category | One-Line Essence | Exam Keyword Trigger |
| :-: | :--- | :--- | :--- | :--- |
| 1 | **Singleton** | Creational | Guarantee one instance + global access point | *Single DB pool / logger / config* |
| 2 | **Factory Method** | Creational | Subclasses decide which concrete product to create | *Creator method overridden by subclass* |
| 3 | **Abstract Factory** | Creational | Create families of related/compatible objects | *Cross-platform UI kits (Win/Mac)* |
| 4 | **Builder** | Creational | Construct a complex object step-by-step | *Telescoping constructor, fluent API* |
| 5 | **Prototype** | Creational | Create new objects by cloning an existing instance | *`clone()`, deep vs shallow copy* |
| 6 | **Object Pool** *(bonus)* | Creational | Reuse expensive objects instead of recreating them | *`acquire()` / `release()`, connections* |
| 7 | **Adapter** | Structural | Convert one interface into another expected by client | *Legacy/3rd-party incompatible interface* |
| 8 | **Bridge** | Structural | Split abstraction & implementation to vary independently | *Avoid $M \times N$ class explosion* |
| 9 | **Composite** | Structural | Compose objects into trees; treat leaves & nodes uniformly | *File/Folder, UI container hierarchy* |
| 10 | **Decorator** | Structural | Dynamically wrap an object to stack extra behavior | *Java I/O streams, coffee toppings* |
| 11 | **Facade** | Structural | Provide one simple entry point to a complex subsystem | *Simplify messy multi-class workflow* |
| 12 | **Flyweight** | Structural | Share immutable intrinsic state to save RAM at scale | *Millions of particles/glyphs/trees* |
| 13 | **Proxy** | Structural | Surrogate with same interface that controls access | *Lazy loading, auth check, caching* |
| 14 | **Chain of Responsibility** | Behavioral | Pass request along a chain of handlers until handled | *HTTP middleware, support escalation* |
| 15 | **Command** | Behavioral | Turn a request/action into a standalone object | *Undo/Redo, queue, macro, button action* |
| 16 | **Interpreter** *(bonus)* | Behavioral | Represent grammar rules as an AST and evaluate it | *Simple DSL, math/regex expression* |
| 17 | **Iterator** | Behavioral | Traverse a collection sequentially without exposing internals | *`hasNext()` / `next()` on custom struct* |
| 18 | **Mediator** | Behavioral | Central hub coordinates many-to-many object interactions | *Air traffic control, chat room, dialog* |
| 19 | **Memento** | Behavioral | Snapshot & restore internal state without breaking encapsulation | *Save/rollback checkpoints, Caretaker* |
| 20 | **Observer** | Behavioral | Notify multiple subscribers automatically on state change | *Pub/Sub, event listeners, reactive UI* |
| 21 | **State** | Behavioral | Alter object behavior when its internal state changes | *Vending machine, order lifecycle, FSM* |
| 22 | **Strategy** | Behavioral | Encapsulate interchangeable algorithms swapped at runtime | *Sorting/routing/payment methods* |
| 23 | **Template Method** | Behavioral | Base class defines algorithm skeleton; subclasses fill steps | *Fixed workflow + `abstract`/hook steps* |
| 24 | **Visitor** | Behavioral | Add new operations to an element hierarchy via double dispatch | *`accept(v)` + `visitConcrete(this)`* |

---

## Lab 1: Creational Design Patterns

> **Core question:** *How do we instantiate objects cleanly without hardcoding concrete classes (`new ConcreteClass()`) everywhere?*

### 1. Singleton
- **Intent:** Ensure a class has **only one instance** and provide a global point of access to it.
- **How to recognize:** Private constructor, private static field holding the instance, public static `getInstance()` method.
- **Key code (Thread-safe Lazy Double-Checked Locking):**
```java
public class ConfigManager {
    private static volatile ConfigManager instance;
    private ConfigManager() {} // private constructor!

    public static ConfigManager getInstance() {
        if (instance == null) {
            synchronized (ConfigManager.class) {
                if (instance == null) {
                    instance = new ConfigManager();
                }
            }
        }
        return instance;
    }
}
```
- **Pros:** Controlled access to sole instance; lazy initialization possible.
- **Cons (Exam favorite!):** Violates **Single Responsibility Principle** (manages lifecycle + business logic); introduces hidden global state; makes unit testing/mocking hard; requires care in multithreading.

---

### 2. Factory Method
- **Intent:** Define an interface/abstract method for creating an object, but let **subclasses decide** which class to instantiate.
- **How to recognize:** A `Creator` base class has business logic calling an abstract `createProduct()` method; `ConcreteCreator` subclasses override `createProduct()`.
- **Key code:**
```java
abstract class Logistics {
    // Business logic depends only on Transport interface
    public void planDelivery() {
        Transport t = createTransport();
        t.deliver();
    }
    protected abstract Transport createTransport(); // Factory Method
}

class RoadLogistics extends Logistics {
    protected Transport createTransport() { return new Truck(); }
}
class SeaLogistics extends Logistics {
    protected Transport createTransport() { return new Ship(); }
}
```
- **Pros:** Follows Open/Closed Principle (OCP) — add new transport by adding a subclass, not modifying `planDelivery()`.
- **Watch out:** Uses **inheritance** (subclassing Creator) to create **one** product type.

---

### 3. Abstract Factory
- **Intent:** Provide an interface for creating **families of related or dependent objects** without specifying their concrete classes.
- **How to recognize:** A factory interface has **multiple** `createX()`, `createY()` methods, and each concrete factory guarantees the returned products **match each other** (e.g., `WindowsFactory` creates `WinButton` + `WinCheckbox`; `MacFactory` creates `MacButton` + `MacCheckbox`).
- **Key code:**
```java
interface GUIFactory {
    Button createButton();
    Checkbox createCheckbox();
}

class WinFactory implements GUIFactory {
    public Button createButton()     { return new WinButton(); }
    public Checkbox createCheckbox() { return new WinCheckbox(); }
}

class App {
    private final GUIFactory factory; // Composition!
    App(GUIFactory factory) { this.factory = factory; }
    void render() { factory.createButton().paint(); factory.createCheckbox().paint(); }
}
```
- **Pros:** Guarantees product compatibility across a family; isolates concrete classes.
- **Cons:** Adding a **new product type** (e.g., `createSlider()`) requires changing the interface and *every* concrete factory.

---

### 4. Builder
- **Intent:** Separate the construction of a complex object from its representation so the same construction process can create different representations.
- **How to recognize:** Eliminates "telescoping constructors" (`new House(4, 2, true, false, null, true)`). Often returns `this` (fluent API) and finishes with `.build()`. Optionally uses a **Director** to run predefined build recipes.
- **Key code:**
```java
class Pizza {
    private final String dough;
    private final boolean extraCheese;
    private Pizza(Builder b) { this.dough = b.dough; this.extraCheese = b.extraCheese; }

    static class Builder {
        private String dough = "thin";
        private boolean extraCheese = false;
        public Builder dough(String d) { this.dough = d; return this; }
        public Builder extraCheese()   { this.extraCheese = true; return this; }
        public Pizza build()           { return new Pizza(this); }
    }
}
// Usage: new Pizza.Builder().dough("thick").extraCheese().build();
```
- **When to use:** Many optional parameters, immutable objects, or multi-step ordered assembly.

---

### 5. Prototype
- **Intent:** Create new objects by **cloning** an existing prototype instance rather than instantiating from scratch.
- **How to recognize:** A `clone()` / `copy()` method in an interface or base class; optionally a Prototype Registry (map of preconfigured templates).
- **Key code:**
```java
interface Shape {
    Shape clone();
}
class Circle implements Shape {
    int radius;
    Circle(Circle source) { this.radius = source.radius; }
    public Shape clone()  { return new Circle(this); }
}
```
- **Exam trap — Shallow vs. Deep Copy:**
  - **Shallow copy:** Copies primitive fields and **references** to nested objects (mutating nested objects affects both clones!).
  - **Deep copy:** Recursively clones nested mutable objects too (tricky with circular references).

---

### 6. Object Pooling *(Good to Know)*
- **Intent:** Maintain a pool of pre-initialized, **reusable** objects to avoid the high cost of frequent creation and destruction.
- **How to recognize:** `acquire()` / `borrow()` and `release()` / `returnObject()` methods; fixed or bounded max pool size.
- **Real-world examples:** Database connection pools (HikariCP), thread pools, game bullet/enemy pools.
- **Watch out:** Always **reset** object state before returning it to the pool (avoid leaking previous user's data!), and handle thread safety + exhausted pool behavior (wait, grow, or fail).

---

## Lab 2: Structural Design Patterns

> **Core question:** *How do we assemble classes and objects into larger, flexible structures while keeping interfaces clean?*

### 7. Adapter
- **Intent:** Convert the interface of a class into another interface clients expect — lets incompatible interfaces collaborate.
- **Analogy:** EU-to-US power plug adapter.
- **Two variants:**
  - **Object Adapter (preferred):** Uses **composition** — wraps the `Adaptee` inside the `Adapter`.
  - **Class Adapter:** Uses **multiple inheritance** (extends Adaptee + implements Target).
- **Key code (Object Adapter):**
```java
interface JsonAnalytics { void processJson(String json); }
class LegacyXmlService  { void analyzeXml(String xml) { /* ... */ } }

class XmlToJsonAdapter implements JsonAnalytics {
    private final LegacyXmlService legacy;
    XmlToJsonAdapter(LegacyXmlService legacy) { this.legacy = legacy; }
    public void processJson(String json) {
        String xml = convertJsonToXml(json);
        legacy.analyzeXml(xml);
    }
}
```

---

### 8. Bridge
- **Intent:** Decouple an **abstraction** from its **implementation** so that the two can vary independently.
- **The Problem it solves:** Suppose you have 3 Shapes (`Circle`, `Square`, `Triangle`) × 3 Renderers (`OpenGL`, `DirectX`, `SVG`). Subclassing gives $3 \times 3 = 9$ classes (Cartesian explosion). Bridge turns inheritance into **composition**: `Shape` *has-a* `Renderer` → only $3 + 3 = 6$ classes!
- **Key code:**
```java
interface Device { void setVolume(int v); } // Implementation hierarchy
class TV implements Device    { public void setVolume(int v) {} }
class Radio implements Device { public void setVolume(int v) {} }

class Remote {                              // Abstraction hierarchy
    protected Device device;                // <-- The BRIDGE!
    Remote(Device d) { this.device = d; }
    void volumeUp()  { device.setVolume(10); }
}
class AdvancedRemote extends Remote {
    AdvancedRemote(Device d) { super(d); }
    void mute() { device.setVolume(0); }
}
```
- **Remember:** Bridge is designed **upfront** when you foresee two orthogonal dimensions of change. Adapter is usually applied **retroactively** to make existing incompatible classes work together.

---

### 9. Composite
- **Intent:** Compose objects into **tree structures** to represent part-whole hierarchies, allowing clients to treat **individual objects (Leaves)** and **compositions (Composites)** uniformly.
- **How to recognize:** Both `Leaf` and `Composite` implement the same `Component` interface; `Composite` holds a `List<Component>` and delegates operations recursively.
- **Key code:**
```java
interface FileSystemItem { int getSize(); }

class FileLeaf implements FileSystemItem {
    int size;
    public int getSize() { return size; }
}

class Folder implements FileSystemItem {
    private List<FileSystemItem> children = new ArrayList<>();
    public void add(FileSystemItem item) { children.add(item); }
    public int getSize() {
        return children.stream().mapToInt(FileSystemItem::getSize).sum();
    }
}
```
- **Real-world examples:** File systems, DOM/UI component trees, organization charts, order boxes containing items or sub-boxes.

---

### 10. Decorator
- **Intent:** Attach additional responsibilities to an object **dynamically** at runtime by wrapping it in decorator objects that share the **exact same interface**.
- **How to recognize:** A base `Decorator` implements `Component` AND wraps a `Component` field (`wrappee`), delegating to it while adding behavior before/after. Wrappers can be **stacked** arbitrarily (`new Encrypted(new Compressed(new FileSource()))`).
- **Key code:**
```java
interface Notifier { void send(String msg); }
class EmailNotifier implements Notifier { public void send(String msg) { /* email */ } }

abstract class NotifierDecorator implements Notifier {
    protected final Notifier wrapped;
    NotifierDecorator(Notifier n) { this.wrapped = n; }
    public void send(String msg)  { wrapped.send(msg); }
}

class SmsDecorator extends NotifierDecorator {
    SmsDecorator(Notifier n) { super(n); }
    public void send(String msg) { super.send(msg); /* + send SMS */ }
}
```
- **Pros:** Flexible alternative to subclassing; obeys Open/Closed & Single Responsibility.
- **Cons:** Hard to remove a specific wrapper from the middle of a stack; order of decorators can matter.

---

### 11. Facade
- **Intent:** Provide a **unified, simplified interface** to a complex subsystem of many classes.
- **How to recognize:** One high-level class (`VideoConverterFacade.convert("file.ogg", "mp4")`) coordinates 5–10 lower-level classes (`CodecFactory`, `BitrateReader`, `AudioMixer`) behind a single convenient method.
- **Key distinction:**
  - **Facade** creates a *new, simpler* interface for a **whole subsystem** (clients can still access subsystem classes directly if needed).
  - **Adapter** makes an existing object conform to a *specific expected* interface.
  - **Proxy** keeps the *same* interface as a single service object.

---

### 12. Flyweight
- **Intent:** Use **sharing** to support huge numbers of fine-grained objects efficiently by splitting state into:
  - **Intrinsic state:** Constant, immutable, shared across many objects (stored **inside** the Flyweight — e.g., tree 3D mesh + texture).
  - **Extrinsic state:** Unique per instance, context-dependent (stored **outside** and passed into methods — e.g., `(x, y)` coordinates).
- **How to recognize:** A `FlyweightFactory` with a cache (`Map<Key, Flyweight>`) returning existing immutable flyweights instead of creating duplicates.
- **Real-world examples:** Text editor character glyphs, game forest trees/particles, Java `Integer.valueOf()` cache & String pool.
- **Trade-off:** Dramatically lowers **RAM**, at the cost of slightly higher CPU/complexity.

---

### 13. Proxy
- **Intent:** Provide a **surrogate or placeholder** for another object (with the **same interface**) to **control access** to it.
- **Common types of Proxy (memorize these!):**
  1. **Virtual Proxy:** Lazy initialization of a heavy object only when actually needed.
  2. **Protection Proxy:** Checks permissions/authentication before forwarding calls.
  3. **Remote Proxy:** Local representative for an object in another address space (RPC/gRPC).
  4. **Caching Proxy:** Caches expensive results before delegating.
  5. **Logging / Smart Reference Proxy:** Logs calls or tracks reference counts.
- **Key code (Virtual + Protection Proxy):**
```java
interface Report { void display(); }

class ReportProxy implements Report {
    private RealReport realReport; // lazy!
    private final String userRole;

    public void display() {
        if (!"ADMIN".equals(userRole)) throw new SecurityException("Denied");
        if (realReport == null) realReport = new RealReport();
        realReport.display();
    }
}
```

---

## Lab 3: Behavioral Design Patterns

> **Core question:** *How do objects communicate, delegate responsibilities, and vary algorithms cleanly?*

### 14. Chain of Responsibility
- **Intent:** Pass a request along a **chain of potential handlers**; each handler decides either to process the request, pass it to `next`, or both.
- **How to recognize:** Handler has a reference to `nextHandler` (`setNext(Handler)`), and `handle(request)` conditionally invokes `next.handle(request)`.
- **Key code:**
```java
abstract class AuthMiddleware {
    protected AuthMiddleware next;
    public AuthMiddleware linkWith(AuthMiddleware next) { this.next = next; return next; }
    public boolean check(Request req) {
        return next == null || next.check(req);
    }
}
```
- **Real-world examples:** Express/ASP.NET HTTP middleware pipelines, GUI event bubbling, tech-support tiers.
- **Watch out:** A request might reach the end of the chain **unhandled** if there's no fallback handler.

---

### 15. Command
- **Intent:** Encapsulate a **request as an object**, decoupling the sender (Invoker) from the receiver — letting you parameterize actions, **queue**, **log**, and support **Undo/Redo**.
- **Participants:** `Invoker` (button/scheduler) → `Command` (`execute()`, `undo()`) → `Receiver` (editor/light doing actual work).
- **Key code:**
```java
interface Command { void execute(); void undo(); }

class PasteCommand implements Command {
    private final Editor editor;
    private String backup;
    public void execute() { backup = editor.getText(); editor.paste(); }
    public void undo()    { editor.setText(backup); }
}
```
- **When to use:** GUI buttons/menu shortcuts, transactional job queues, macros, undo history stacks.

---

### 16. Interpreter *(Good to Know)*
- **Intent:** Given a simple language, define a representation for its **grammar** (Abstract Syntax Tree) along with an `interpret(context)` method to evaluate sentences.
- **How to recognize:** `TerminalExpression` (literals/variables) + `NonTerminalExpression` (`AddExpression`, `AndExpression`) forming a recursive tree (looks structurally like Composite!).
- **Key code:**
```java
interface Expr { int interpret(Map<String, Integer> ctx); }
class NumExpr implements Expr { int n; public int interpret(Map<String, Integer> c) { return n; } }
class AddExpr implements Expr {
    Expr left, right;
    public int interpret(Map<String, Integer> c) { return left.interpret(c) + right.interpret(c); }
}
```
- **Trade-off:** Clean for tiny grammars (SQL filters, math formulas, rule engines), becomes unmaintainable for complex languages (use parser generators like ANTLR instead).

---

### 17. Iterator
- **Intent:** Provide a way to access elements of an aggregate/collection **sequentially without exposing** its underlying representation (array, tree, graph, linked list).
- **How to recognize:** `hasNext()` / `next()` interface returned by `collection.createIterator()`. Allows multiple independent traversals simultaneously (e.g., BFS vs DFS over the same tree).
- **Real-world examples:** Java `Iterator<T>`, C# `IEnumerator<T>`, JS `Symbol.iterator`, Python `__iter__`/`__next__`.

---

### 18. Mediator
- **Intent:** Define a **central object** that encapsulates how a set of objects interact, promoting loose coupling by preventing objects from referring to each other directly.
- **Analogy:** Air Traffic Control Tower — planes talk to the tower, never directly to 50 other planes. Reduces $N(N-1)/2$ connections to $N$.
- **Key code:**
```java
interface DialogMediator { void notify(Component sender, String event); }

class LoginDialog implements DialogMediator {
    Checkbox rememberMe; Button submitBtn; TextBox userBox;
    public void notify(Component sender, String event) {
        if (sender == userBox && "change".equals(event)) {
            submitBtn.setEnabled(!userBox.isEmpty());
        }
    }
}
```
- **Watch out:** Mediator can grow into a monolithic **"God Object"** if too much logic is dumped into it.

---

### 19. Memento
- **Intent:** Capture and externalize an object's internal state so it can be **restored later**, **without violating encapsulation** (other objects cannot peek inside the snapshot).
- **Participants (memorize all 3!):**
  1. **Originator:** The object whose state is saved (`save()` → Memento, `restore(Memento)`).
  2. **Memento:** Immutable opaque snapshot holding the state.
  3. **Caretaker:** Holds the history stack of Mementos (`List<Memento>`) and triggers undo, **never** modifying or inspecting Memento internals.
- **Watch out:** Storing many full snapshots of huge objects can consume a lot of RAM.

---

### 20. Observer
- **Intent:** Define a **one-to-many** dependency between objects so that when one object (**Subject / Publisher**) changes state, all its dependents (**Observers / Subscribers**) are notified automatically.
- **How to recognize:** `subscribe(o)`, `unsubscribe(o)`, `notifyObservers()` iterating over a list of listeners.
- **Key code:**
```java
interface Observer { void update(double price); }

class StockTicker {
    private final List<Observer> observers = new ArrayList<>();
    public void subscribe(Observer o) { observers.add(o); }
    public void setPrice(double p)    { observers.forEach(o -> o.update(p)); }
}
```
- **Watch out:** **Lapsed Listener problem** (memory leaks if observers forget to unsubscribe), notification order is usually unspecified, push vs pull models.

---

### 21. State
- **Intent:** Allow an object to **alter its behavior when its internal state changes** — the object appears to change its class. Replaces massive `if/else` or `switch(state)` blocks.
- **How to recognize:** `Context` delegates actions to its current `State` object. **Crucially**, concrete `State` objects often know about other states and trigger transitions (`context.setState(new PaidState())`)!
- **Key code:**
```java
interface OrderState { void pay(Order ctx); void ship(Order ctx); }

class PendingState implements OrderState {
    public void pay(Order ctx)  { ctx.setState(new PaidState()); }
    public void ship(Order ctx) { throw new IllegalStateException("Pay first!"); }
}
```
- **Real-world examples:** TCP connection states, vending machines, document workflow (Draft → Moderation → Published), media player states.

---

### 22. Strategy
- **Intent:** Define a family of **interchangeable algorithms**, encapsulate each one, and make them swappable at runtime.
- **How to recognize:** `Context` holds a `Strategy` interface chosen/injected by the **client**. Concrete strategies are **independent** and do NOT know about each other or transition between themselves.
- **Key code:**
```java
interface RouteStrategy { Route buildRoute(Point a, Point b); }
class CarStrategy  implements RouteStrategy { /* fastest roads */ }
class WalkStrategy implements RouteStrategy { /* sidewalks */ }

class Navigator {
    private RouteStrategy strategy;
    public void setStrategy(RouteStrategy s) { this.strategy = s; }
    public Route navigate(Point a, Point b)  { return strategy.buildRoute(a, b); }
}
```
- **Follows:** Composition over inheritance + Open/Closed Principle.

---

### 23. Template Method
- **Intent:** Define the **skeleton of an algorithm** in a base class (`final` template method), deferring specific variable steps to subclasses via abstract methods or optional **hooks**.
- **How to recognize:** **Inheritance**-based ("Hollywood Principle: *Don't call us, we'll call you*").
- **Key code:**
```java
abstract class DataMiner {
    // Template method: fixed order of steps!
    public final void mine(String path) {
        openFile(path);
        extractData();
        parseData();
        closeFile();
    }
    protected abstract void extractData(); // subclass must implement
    protected void parseData() { /* default hook */ }
    private void openFile(String p) {}
    private void closeFile() {}
}
```
- **vs. Strategy:** Template Method varies **parts** of an algorithm via **inheritance** (static); Strategy swaps the **entire** algorithm via **composition** (dynamic at runtime).

---

### 24. Visitor
- **Intent:** Separate an **algorithm/operation** from the object structure on which it operates, letting you add **new operations** without modifying the element classes.
- **How to recognize (Double Dispatch!):**
  - Element has `accept(Visitor v)` which calls `v.visitConcreteElement(this)`.
  - Visitor has overloaded methods `visitCircle(Circle c)`, `visitRect(Rect r)`.
- **Key code:**
```java
interface Shape { void accept(ShapeVisitor v); }
class Circle implements Shape {
    public void accept(ShapeVisitor v) { v.visitCircle(this); } // Double dispatch!
}

interface ShapeVisitor { void visitCircle(Circle c); void visitRect(Rect r); }
class XmlExportVisitor implements ShapeVisitor {
    public void visitCircle(Circle c) { /* export circle XML */ }
    public void visitRect(Rect r)     { /* export rect XML */ }
}
```
- **Trade-off (Classic Exam Question!):**
  - **Easy** to add new **operations** (just create a new Visitor class).
  - **Hard** to add new **element classes** (must update the Visitor interface and every Visitor implementation).

---

## Professor's Exam Trap Sheet: Don't Confuse These!

### 1. The Structural "Wrappers" (Most Tested!)

| Pattern | Same Interface as Wrapped? | Primary Intent | Key Clues |
| :--- | :---: | :--- | :--- |
| **Adapter** | **No** (translates A → B) | Fix interface incompatibility | Wraps legacy/3rd-party class |
| **Decorator** | **Yes** | Stack/add extra **behavior** dynamically | Client composes layers (`new B(new A(x))`) |
| **Proxy** | **Yes** | **Control access** (lazy, auth, cache, remote) | Proxy often manages service lifecycle itself |
| **Facade** | **No** (new simple API) | Simplify a **multi-class subsystem** | One class coordinating many classes |
| **Bridge** | Split into 2 hierarchies | Let abstraction & implementation vary separately | Designed upfront; prevents $M \times N$ subclasses |

### 2. Creational Look-Alikes
- **Factory Method vs. Abstract Factory:**
  - *Factory Method* = **one** method overridden by subclasses (**inheritance**) to create **one** product.
  - *Abstract Factory* = an object (**composition**) with **multiple** factory methods creating a **compatible family** of products.
- **Abstract Factory vs. Builder:**
  - *Abstract Factory* returns the product **immediately** (focus: *which family?*).
  - *Builder* constructs one complex object **step-by-step** and returns it at the end via `.build()` (focus: *how to assemble?*).
- **Singleton vs. Flyweight vs. Object Pool:**
  - *Singleton*: Strictly **1** mutable/shared instance for the whole app.
  - *Flyweight*: **Many** shared **immutable** instances keyed by intrinsic state (saves memory).
  - *Object Pool*: Bounded set of **mutable** reusable objects checked out exclusively (`acquire`/`release`) and returned.

### 3. Behavioral Look-Alikes
- **Strategy vs. State:**
  - *Same UML diagram!*
  - **Strategy:** Client picks the algorithm; strategies are **independent** and unaware of each other.
  - **State:** States represent lifecycle phases, often **know about other states**, and **trigger transitions** automatically.
- **Strategy vs. Template Method:**
  - **Strategy** = **composition** (swaps entire algorithm at runtime).
  - **Template Method** = **inheritance** (base class locks skeleton, subclasses override steps at compile time).
- **Command vs. Memento:**
  - **Command** encapsulates an *operation* (undo can reverse the action or store a Memento).
  - **Memento** encapsulates a *state snapshot* without breaking encapsulation.
- **Observer vs. Mediator:**
  - **Observer** distributes one-way pub/sub notifications (`1 → N`).
  - **Mediator** centralizes complex bi-directional coordination among peers (`N ↔ Hub ↔ N`).
- **Chain of Responsibility vs. Decorator:**
  - Both chain objects recursively. **Decorator** adds behavior to *every* layer without breaking the flow; **Chain of Responsibility** handlers can **short-circuit / stop** propagation once a request is handled or rejected.
- **Composite vs. Decorator:**
  - **Composite** aggregates **many children** (`List<Component>`) into a tree (sums/collects results).
  - **Decorator** wraps **one** component (`Component wrappee`) to add extra behavior.

---

## Running & Deploying the Quiz

### Locally
Just open [`quiz/index.html`](quiz/index.html) directly in any browser — zero build step or server required!

### On GitHub Pages
This repository includes a GitHub Actions workflow at [`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml) that automatically publishes the `quiz/` folder whenever you push to `main`:

1. Create a new repository on GitHub and push this folder:
   ```bash
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git push -u origin main
   ```
2. In your GitHub repo, go to **Settings → Pages → Build and deployment → Source** and select **GitHub Actions**.
3. Wait ~30 seconds for the workflow to finish, then open `https://<your-username>.github.io/<your-repo>/` on desktop or mobile!
