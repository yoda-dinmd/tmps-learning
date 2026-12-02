# TMPS — Design Patterns 1-Hour Study Guide

A focused, exam-ready crash course covering all **24 design patterns** from the **Tehnici și Metode de Proiectare Software (TMPS)** labs (Creational, Structural, and Behavioral) — complete with **stated intents**, **Mermaid UML class diagrams**, **advantages & disadvantages**, **code snippets**, and an **interactive quiz** (including UML diagram recognition!).

> **Interactive Quiz:** Open [`quiz/index.html`](quiz/index.html) locally or via your deployed **GitHub Pages** URL once pushed.

---

## 60-Minute Study Plan

| Time | Focus | Goal |
| :--- | :--- | :--- |
| **00–05 min** | Master Cheat Table | Map every pattern name to its category & one-line trigger. |
| **05–15 min** | Lab 1: Creational (6) | Nail intents, UML shapes, pros/cons, and instantiation mechanics. |
| **15–28 min** | Lab 2: Structural (7) | Master the UML differences between Adapter, Bridge, Composite, Decorator, Facade, Flyweight, and Proxy. |
| **28–45 min** | Lab 3: Behavioral (11) | Study communication structures, double dispatch, and state/algorithm swaps. |
| **45–50 min** | Exam Traps & Comparisons | Drill the look-alike pairs and identical-UML traps professors love. |
| **50–60 min** | Interactive Quiz | Run both **Code Snippets** and **UML Diagrams** filters in `quiz/index.html`. |

---

## Master Cheat Table (All 24 Patterns)

| # | Pattern | Category | One-Line Essence | Exam Keyword Trigger |
| :-: | :--- | :--- | :--- | :--- |
| 1 | **Singleton** | Creational | Guarantee one instance + global access point | *Private constructor, static `getInstance()`* |
| 2 | **Factory Method** | Creational | Subclasses decide which concrete product to create | *Abstract `createProduct()` overridden by subclass* |
| 3 | **Abstract Factory** | Creational | Create families of related/compatible objects | *Cross-platform UI kits (Win/Mac)* |
| 4 | **Builder** | Creational | Construct a complex object step-by-step | *Telescoping constructor, fluent API, Director* |
| 5 | **Prototype** | Creational | Create new objects by cloning an existing instance | *`clone()`, deep vs shallow copy* |
| 6 | **Object Pool** *(bonus)* | Creational | Reuse expensive objects instead of recreating them | *`acquire()` / `release()`, DB connections* |
| 7 | **Adapter** | Structural | Convert one interface into another expected by client | *Legacy/3rd-party incompatible interface* |
| 8 | **Bridge** | Structural | Split abstraction & implementation to vary independently | *Avoid $M \times N$ class explosion* |
| 9 | **Composite** | Structural | Compose objects into trees; treat leaves & nodes uniformly | *File/Folder, UI container hierarchy* |
| 10 | **Decorator** | Structural | Dynamically wrap an object to stack extra behavior | *Java I/O streams, recursive single wrapper* |
| 11 | **Facade** | Structural | Provide one simple entry point to a complex subsystem | *Simplify messy multi-class workflow* |
| 12 | **Flyweight** | Structural | Share immutable intrinsic state to save RAM at scale | *Intrinsic vs extrinsic, millions of glyphs* |
| 13 | **Proxy** | Structural | Surrogate with same interface that controls access | *Lazy loading, auth check, caching, RPC* |
| 14 | **Chain of Responsibility** | Behavioral | Pass request along a chain of handlers until handled | *Self-referencing `next`, middleware* |
| 15 | **Command** | Behavioral | Turn a request/action into a standalone object | *Undo/Redo, queue, macro, Invoker/Receiver* |
| 16 | **Interpreter** *(bonus)* | Behavioral | Represent grammar rules as an AST and evaluate it | *Terminal/NonTerminal `interpret(ctx)`* |
| 17 | **Iterator** | Behavioral | Traverse a collection sequentially without exposing internals | *`hasNext()` / `next()` on custom struct* |
| 18 | **Mediator** | Behavioral | Central hub coordinates many-to-many object interactions | *Air traffic control, chat room, dialog* |
| 19 | **Memento** | Behavioral | Snapshot & restore internal state without breaking encapsulation | *Originator, Memento, Caretaker* |
| 20 | **Observer** | Behavioral | Notify multiple subscribers automatically on state change | *Pub/Sub, `subscribe`/`notify`, reactive UI* |
| 21 | **State** | Behavioral | Alter object behavior when its internal state changes | *Vending machine, states trigger transitions* |
| 22 | **Strategy** | Behavioral | Encapsulate interchangeable algorithms swapped at runtime | *Sorting/routing/payment methods* |
| 23 | **Template Method** | Behavioral | Base class defines algorithm skeleton; subclasses fill steps | *Fixed workflow + `abstract`/hook steps* |
| 24 | **Visitor** | Behavioral | Add new operations to an element hierarchy via double dispatch | *`accept(v)` + `visitConcrete(this)`* |

---

## Lab 1: Creational Design Patterns

> **Core question:** *How do we instantiate objects cleanly without hardcoding concrete classes (`new ConcreteClass()`) everywhere?*

### 1. Singleton
- **Intent:** Ensure a class has **only one instance** throughout the application and provide a **global point of access** to it.
- **UML Structure:**
```mermaid
classDiagram
    class Singleton {
        -static instance : Singleton
        -Singleton()
        +static getInstance() Singleton
        +businessLogic()
    }
    Singleton --> Singleton : holds single instance
```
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
- **Advantages:**
  - Guarantees strictly one shared instance (e.g., configuration registry, logger).
  - Supports lazy initialization (created only on first use).
  - Provides a single controlled global access point.
- **Disadvantages:**
  - Violates the **Single Responsibility Principle (SRP)** (manages both its lifecycle and domain logic).
  - Introduces hidden global state, making unit testing and mocking difficult.
  - Requires careful synchronization in multithreaded environments.

---

### 2. Factory Method
- **Intent:** Define an interface or abstract method for creating an object, while letting **subclasses decide** which concrete class to instantiate.
- **UML Structure:**
```mermaid
classDiagram
    class Product {
        <<interface>>
        +deliver()
    }
    class ConcreteProductA {
        +deliver()
    }
    class ConcreteProductB {
        +deliver()
    }
    class Creator {
        <<abstract>>
        +planDelivery()
        +createProduct()* Product
    }
    class ConcreteCreatorA {
        +createProduct() Product
    }
    class ConcreteCreatorB {
        +createProduct() Product
    }
    Product <|.. ConcreteProductA
    Product <|.. ConcreteProductB
    Creator <|-- ConcreteCreatorA
    Creator <|-- ConcreteCreatorB
    ConcreteCreatorA ..> ConcreteProductA : creates
    ConcreteCreatorB ..> ConcreteProductB : creates
    Creator ..> Product : uses
```
- **Key code:**
```java
abstract class Logistics {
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
- **Advantages:**
  - Decouples creator business logic from concrete product classes.
  - Follows the **Open/Closed Principle (OCP)** — add new product types by introducing new subclasses without changing existing code.
  - Centralizes creation logic in one place (**SRP**).
- **Disadvantages:**
  - Can introduce parallel class hierarchies (a new `Creator` subclass for every new `Product`), increasing code complexity.
  - Relies on inheritance, which is less flexible than composition.

---

### 3. Abstract Factory
- **Intent:** Provide an interface for creating **families of related or dependent objects** without specifying their concrete classes.
- **UML Structure:**
```mermaid
classDiagram
    class Client {
        -factory : GUIFactory
        +renderUI()
    }
    class GUIFactory {
        <<interface>>
        +createButton() Button
        +createCheckbox() Checkbox
    }
    class WinFactory {
        +createButton() Button
        +createCheckbox() Checkbox
    }
    class MacFactory {
        +createButton() Button
        +createCheckbox() Checkbox
    }
    class Button {
        <<interface>>
        +paint()
    }
    class Checkbox {
        <<interface>>
        +paint()
    }
    Client --> GUIFactory
    GUIFactory <|.. WinFactory
    GUIFactory <|.. MacFactory
    GUIFactory ..> Button : creates
    GUIFactory ..> Checkbox : creates
```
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
- **Advantages:**
  - Guarantees **product compatibility** across a family (e.g., Windows buttons never mix with macOS checkboxes).
  - Isolates concrete classes from client code via composition.
  - Adding a new product **family** (e.g., `LinuxFactory`) follows **OCP**.
- **Disadvantages:**
  - Adding a new **product type** (e.g., `createSlider()`) requires modifying the `AbstractFactory` interface and **every** concrete factory.
  - Introduces many interfaces and classes for simple projects.

---

### 4. Builder
- **Intent:** Separate the **step-by-step construction** of a complex object from its representation so that the same construction process can produce different representations.
- **UML Structure:**
```mermaid
classDiagram
    class Director {
        +constructSportsCar(b : Builder)
    }
    class Builder {
        <<interface>>
        +reset()
        +setSeats(n : int)
        +setEngine(e : String)
        +build() Product
    }
    class ConcreteBuilder {
        -result : Product
        +reset()
        +setSeats(n : int)
        +setEngine(e : String)
        +build() Product
    }
    class Product {
        -seats : int
        -engine : String
    }
    Director o--> Builder
    Builder <|.. ConcreteBuilder
    ConcreteBuilder ..> Product : builds
```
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
```
- **Advantages:**
  - Eliminates unreadable **telescoping constructors** with many optional parameters.
  - Supports **immutable** target objects and step-by-step validation before `.build()`.
  - Reuses the same construction sequence (`Director`) to create completely different representations (e.g., `Car` vs `CarManual`).
- **Disadvantages:**
  - Increases boilerplate code (requires a separate Builder class mirroring product fields).
  - Overkill for small objects with only 2–3 required parameters.

---

### 5. Prototype
- **Intent:** Specify the kinds of objects to create using a prototypical instance, and create new objects by **cloning** that existing instance without coupling to its concrete class.
- **UML Structure:**
```mermaid
classDiagram
    class Client {
        +duplicate(p : Prototype)
    }
    class Prototype {
        <<interface>>
        +clone() Prototype
    }
    class ConcretePrototype {
        -field : String
        +ConcretePrototype(src : ConcretePrototype)
        +clone() Prototype
    }
    Client --> Prototype
    Prototype <|.. ConcretePrototype
```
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
- **Advantages:**
  - Avoids expensive initialization (DB lookups, heavy parsing) by duplicating a prebuilt instance.
  - Clones objects **without coupling** client code to their concrete subclasses.
  - Reduces the need for deep factory subclass hierarchies (especially with a Prototype Registry).
- **Disadvantages:**
  - Implementing **deep copy** on complex object graphs with nested mutable objects or **circular references** is error-prone.
  - Shallow copy bugs silently share mutable references between original and clone.

---

### 6. Object Pooling *(Good to Know)*
- **Intent:** Maintain a cache of pre-initialized, **reusable** mutable objects so clients borrow and return them (`acquire()` / `release()`) instead of repeatedly allocating and destroying expensive resources.
- **UML Structure:**
```mermaid
classDiagram
    class Client {
        +useResource()
    }
    class ObjectPool {
        -available : Queue~Reusable~
        -inUse : Set~Reusable~
        +acquire() Reusable
        +release(r : Reusable)
    }
    class Reusable {
        +doWork()
        +resetState()
    }
    Client --> ObjectPool : borrows/returns
    ObjectPool o-- Reusable : manages pool
    Client ..> Reusable : uses
```
- **Advantages:**
  - Drastically boosts performance when object creation/teardown is expensive (DB connections, threads, sockets).
  - Caps maximum resource consumption via a bounded pool size.
- **Disadvantages:**
  - **Dirty state leaks** if `resetState()` is forgotten or incomplete before returning an object.
  - Adds concurrency complexity (thread synchronization, pool exhaustion/timeouts, idle object eviction).

---

## Lab 2: Structural Design Patterns

> **Core question:** *How do we assemble classes and objects into larger, flexible structures while keeping interfaces clean?*

### 7. Adapter
- **Intent:** Convert the interface of a class into **another interface** that clients expect, allowing classes with incompatible interfaces to collaborate.
- **UML Structure (Object Adapter):**
```mermaid
classDiagram
    class Client
    class Target {
        <<interface>>
        +request(json : String)
    }
    class Adapter {
        -adaptee : Adaptee
        +request(json : String)
    }
    class Adaptee {
        +specificRequest(xml : String)
    }
    Client --> Target
    Target <|.. Adapter
    Adapter o--> Adaptee : wraps & translates
```
- **Key code (Object Adapter):**
```java
interface JsonAnalytics { void processJson(String json); }
class LegacyXmlService  { void analyzeXml(String xml) { /* ... */ } }

class XmlToJsonAdapter implements JsonAnalytics {
    private final LegacyXmlService legacy;
    XmlToJsonAdapter(LegacyXmlService legacy) { this.legacy = legacy; }
    public void processJson(String json) {
        legacy.analyzeXml(convertJsonToXml(json));
    }
}
```
- **Advantages:**
  - Integrates legacy or third-party code without modifying its source (**OCP**).
  - Separates interface/data conversion from primary business logic (**SRP**).
  - Object Adapter works with any subclass of `Adaptee`.
- **Disadvantages:**
  - Adds an extra layer of indirection and wrapper classes; sometimes simply refactoring the service interface (if you own it) is cleaner.
  - Class Adapter requires multiple class inheritance (not supported for classes in Java/C#).

---

### 8. Bridge
- **Intent:** Decouple an **abstraction** from its **implementation** so that the two hierarchies can vary and evolve independently.
- **UML Structure:**
```mermaid
classDiagram
    class Abstraction {
        #impl : Implementation
        +operation()
    }
    class RefinedAbstraction {
        +extendedOperation()
    }
    class Implementation {
        <<interface>>
        +operationImpl()
    }
    class ConcreteImplA {
        +operationImpl()
    }
    class ConcreteImplB {
        +operationImpl()
    }
    Abstraction <|-- RefinedAbstraction
    Abstraction o--> Implementation : bridge
    Implementation <|.. ConcreteImplA
    Implementation <|.. ConcreteImplB
```
- **Key code:**
```java
interface Device { void setVolume(int v); } // Implementation
class Remote {                              // Abstraction
    protected Device device;                // <-- The BRIDGE!
    Remote(Device d) { this.device = d; }
    void volumeUp()  { device.setVolume(10); }
}
class AdvancedRemote extends Remote {
    AdvancedRemote(Device d) { super(d); }
    void mute() { device.setVolume(0); }
}
```
- **Advantages:**
  - Eliminates **$M \times N$ Cartesian subclass explosion** (turns $M \times N$ into $M + N$ classes).
  - Lets both hierarchies expand independently (**OCP** & **SRP**).
  - Allows switching implementations at runtime.
- **Disadvantages:**
  - Adds upfront architectural complexity and indirection — overkill if a class only varies along one dimension.

---

### 9. Composite
- **Intent:** Compose objects into **tree structures** to represent part-whole hierarchies, allowing clients to treat **individual objects (Leaves)** and **compositions (Composites)** uniformly.
- **UML Structure:**
```mermaid
classDiagram
    class Client
    class Component {
        <<interface>>
        +operation()
    }
    class Leaf {
        +operation()
    }
    class Composite {
        -children : List~Component~
        +add(c : Component)
        +remove(c : Component)
        +operation()
    }
    Client --> Component
    Component <|.. Leaf
    Component <|.. Composite
    Composite o--> Component : children *
```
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
- **Advantages:**
  - Simplifies client code — recursive operations work identically on single elements and nested trees.
  - Easy to introduce new leaf or container types without breaking existing code (**OCP**).
- **Disadvantages:**
  - Hard to restrict which component types a Composite may contain (requires runtime checks).
  - Forces a **transparency vs. safety** trade-off: putting `add()/remove()` on `Component` makes leaves expose meaningless methods.

---

### 10. Decorator
- **Intent:** Attach additional responsibilities to an object **dynamically** at runtime, providing a flexible alternative to subclassing for extending functionality.
- **UML Structure:**
```mermaid
classDiagram
    class Component {
        <<interface>>
        +execute()
    }
    class ConcreteComponent {
        +execute()
    }
    class BaseDecorator {
        <<abstract>>
        #wrappee : Component
        +execute()
    }
    class ConcreteDecoratorA {
        +execute()
    }
    class ConcreteDecoratorB {
        +execute()
    }
    Component <|.. ConcreteComponent
    Component <|.. BaseDecorator
    BaseDecorator o--> Component : wraps 1
    BaseDecorator <|-- ConcreteDecoratorA
    BaseDecorator <|-- ConcreteDecoratorB
```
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
- **Advantages:**
  - Combine multiple behaviors dynamically at runtime without subclass explosion.
  - Preserves the exact same interface (transparent to clients).
  - Follows **SRP** and **OCP** — each wrapper has one focused responsibility.
- **Disadvantages:**
  - Hard to remove a specific wrapper from the middle of a deeply nested stack.
  - Behavior can depend delicately on wrapper **order** (e.g., compress-then-encrypt vs. encrypt-then-compress).
  - Instantiation code can look ugly (`new A(new B(new C(base)))`).

---

### 11. Facade
- **Intent:** Provide a **unified, simplified high-level interface** to a set of interfaces in a complex subsystem, making the subsystem easier to use.
- **UML Structure:**
```mermaid
classDiagram
    class Client
    class Facade {
        -subA : SubsystemA
        -subB : SubsystemB
        -subC : SubsystemC
        +simpleOperation()
    }
    class SubsystemA {
        +opA()
    }
    class SubsystemB {
        +opB()
    }
    class SubsystemC {
        +opC()
    }
    Client --> Facade
    Facade --> SubsystemA
    Facade --> SubsystemB
    Facade --> SubsystemC
```
- **Advantages:**
  - Shields client code from complex subsystem dependencies and setup order.
  - Reduces coupling between clients and subsystem internals while still allowing direct access for power users.
- **Disadvantages:**
  - Can easily bloat into a **God Object** coupled to every class in the application if overloaded with responsibilities.
  - Adds an extra abstraction layer that may need updates when subsystem APIs change.

---

### 12. Flyweight
- **Intent:** Use **sharing** to support large numbers of fine-grained objects efficiently by separating immutable **intrinsic** (shared) state from context-dependent **extrinsic** (unique) state.
- **UML Structure:**
```mermaid
classDiagram
    class Context {
        -extrinsicState
        -flyweight : Flyweight
        +operation()
    }
    class FlyweightFactory {
        -cache : Map~Key, Flyweight~
        +getFlyweight(key) Flyweight
    }
    class Flyweight {
        -intrinsicState
        +operation(extrinsicState)
    }
    Context --> Flyweight : passes extrinsic state
    Context ..> FlyweightFactory : requests
    FlyweightFactory o--> Flyweight : caches immutable
```
- **Advantages:**
  - Dramatically reduces **RAM consumption** when an application needs millions of similar objects (glyphs, particles, game trees).
- **Disadvantages:**
  - Trades **RAM for CPU** (extrinsic state must be computed or passed on every call).
  - Significantly complicates code by splitting an object's logical state across two classes; intrinsic state must stay strictly immutable.

---

### 13. Proxy
- **Intent:** Provide a **surrogate or placeholder** for another object (sharing the same interface) to **control access** to it (lazy initialization, authorization, caching, remote calls, logging).
- **UML Structure:**
```mermaid
classDiagram
    class Client
    class ServiceInterface {
        <<interface>>
        +operation()
    }
    class Proxy {
        -realService : RealService
        +checkAccess() boolean
        +operation()
    }
    class RealService {
        +operation()
    }
    Client --> ServiceInterface
    ServiceInterface <|.. Proxy
    ServiceInterface <|.. RealService
    Proxy o--> RealService : controls access
```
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
- **Advantages:**
  - Controls the real service transparently without clients knowing (**OCP**).
  - Enables lazy loading (Virtual), security checks (Protection), caching, and remote communication (Remote) cleanly.
  - Manages the real service's lifecycle even before it exists.
- **Disadvantages:**
  - Adds latency/indirection to method calls.
  - Increases codebase complexity with extra proxy classes mirroring service interfaces.

---

## Lab 3: Behavioral Design Patterns

> **Core question:** *How do objects communicate, delegate responsibilities, and vary algorithms cleanly?*

### 14. Chain of Responsibility
- **Intent:** Avoid coupling the sender of a request to its receiver by giving **multiple objects** a chance to handle the request along a linked chain until one handles or stops it.
- **UML Structure:**
```mermaid
classDiagram
    class Client
    class Handler {
        <<abstract>>
        #next : Handler
        +setNext(h : Handler) Handler
        +handle(req)
    }
    class ConcreteHandlerA {
        +handle(req)
    }
    class ConcreteHandlerB {
        +handle(req)
    }
    Client --> Handler
    Handler o--> Handler : next
    Handler <|-- ConcreteHandlerA
    Handler <|-- ConcreteHandlerB
```
- **Advantages:**
  - Decouples request senders from receivers (**SRP**).
  - Lets you add, remove, or reorder handlers dynamically at runtime (**OCP**).
- **Disadvantages:**
  - A request may reach the end of the chain **unhandled** if there is no fallback handler.
  - Long chains can be harder to debug and trace at runtime.

---

### 15. Command
- **Intent:** Encapsulate a **request as a standalone object**, thereby letting you parameterize clients with different requests, queue or log requests, and support **undoable** operations.
- **UML Structure:**
```mermaid
classDiagram
    class Client
    class Invoker {
        -command : Command
        +setCommand(c : Command)
        +executeCommand()
    }
    class Command {
        <<interface>>
        +execute()
        +undo()
    }
    class ConcreteCommand {
        -receiver : Receiver
        +execute()
        +undo()
    }
    class Receiver {
        +action()
    }
    Client ..> ConcreteCommand : creates
    Client ..> Receiver
    Invoker o--> Command
    Command <|.. ConcreteCommand
    ConcreteCommand --> Receiver : delegates work
```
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
- **Advantages:**
  - Decouples classes that invoke operations from classes that execute them (**SRP**).
  - Makes **Undo/Redo**, macros (composite commands), deferred execution, and job queues easy to implement.
  - Follows **OCP** — add new commands without touching existing invokers.
- **Disadvantages:**
  - Proliferation of many small concrete Command classes, adding an extra indirection layer between sender and receiver.

---

### 16. Interpreter *(Good to Know)*
- **Intent:** Given a simple language, define a representation for its **grammar** (as an Abstract Syntax Tree) along with an **interpreter** that evaluates sentences in that language.
- **UML Structure:**
```mermaid
classDiagram
    class Client
    class Context
    class AbstractExpression {
        <<interface>>
        +interpret(ctx : Context)
    }
    class TerminalExpression {
        +interpret(ctx : Context)
    }
    class NonTerminalExpression {
        -left : AbstractExpression
        -right : AbstractExpression
        +interpret(ctx : Context)
    }
    Client --> AbstractExpression
    Client ..> Context
    AbstractExpression <|.. TerminalExpression
    AbstractExpression <|.. NonTerminalExpression
    NonTerminalExpression o--> AbstractExpression : sub-expressions
```
- **Advantages:**
  - Easy to represent and extend simple grammars (query filters, rule engines, boolean/math expressions) because each rule is a class.
- **Disadvantages:**
  - **Scales poorly** for complex grammars (dozens of rules create a massive, slow AST class hierarchy — use parser generators like ANTLR instead).

---

### 17. Iterator
- **Intent:** Provide a way to access elements of an aggregate object **sequentially** without exposing its underlying internal representation.
- **UML Structure:**
```mermaid
classDiagram
    class Client
    class IterableCollection {
        <<interface>>
        +createIterator() Iterator
    }
    class ConcreteCollection {
        +createIterator() Iterator
    }
    class Iterator {
        <<interface>>
        +hasNext() boolean
        +next() Element
    }
    class ConcreteIterator {
        -collection : ConcreteCollection
        -cursor : int
        +hasNext() boolean
        +next() Element
    }
    Client --> IterableCollection
    Client --> Iterator
    IterableCollection <|.. ConcreteCollection
    Iterator <|.. ConcreteIterator
    ConcreteCollection ..> ConcreteIterator : creates
    ConcreteIterator --> ConcreteCollection : traverses
```
- **Advantages:**
  - Extracts bulky traversal algorithms out of collections (**SRP**).
  - Supports multiple simultaneous, independent traversals (e.g., BFS & DFS) over the same collection.
  - Uniform client iteration across lists, trees, and graphs (**OCP**).
- **Disadvantages:**
  - Overkill for simple linear collections that already have native array/list iteration.
  - Modifying a collection while iterating can cause `ConcurrentModificationException` unless handled carefully.

---

### 18. Mediator
- **Intent:** Define a **central hub object** that encapsulates how a set of objects interact, promoting loose coupling by preventing objects from referring to each other explicitly.
- **UML Structure:**
```mermaid
classDiagram
    class Mediator {
        <<interface>>
        +notify(sender : Component, event : String)
    }
    class ConcreteMediator {
        -compA : ComponentA
        -compB : ComponentB
        +notify(sender : Component, event : String)
    }
    class Component {
        #mediator : Mediator
    }
    class ComponentA {
        +doA()
    }
    class ComponentB {
        +doB()
    }
    Mediator <|.. ConcreteMediator
    Component --> Mediator
    Component <|-- ComponentA
    Component <|-- ComponentB
    ConcreteMediator --> ComponentA
    ConcreteMediator --> ComponentB
```
- **Advantages:**
  - Replaces tangled $N$-to-$N$ direct dependencies with clean star topology ($N$ links to the hub).
  - Centralizes interaction rules in one place (**SRP**), making individual components much easier to reuse.
- **Disadvantages:**
  - Over time, the Mediator can grow into a bloated, hard-to-maintain **God Object**.

---

### 19. Memento
- **Intent:** Capture and externalize an object's internal state so it can be **restored later**, **without violating encapsulation**.
- **UML Structure:**
```mermaid
classDiagram
    class Originator {
        -state : String
        +save() Memento
        +restore(m : Memento)
    }
    class Memento {
        -state : String
        +getState() String
    }
    class Caretaker {
        -history : Stack~Memento~
        +backup()
        +undo()
    }
    Originator ..> Memento : creates & reads
    Caretaker o--> Memento : stores opaque history
    Caretaker --> Originator : triggers save/restore
```
- **Advantages:**
  - Produces state snapshots without exposing the Originator's private fields.
  - Simplifies Originator code by offloading history stack management to the Caretaker (**SRP**).
- **Disadvantages:**
  - High **RAM usage** if snapshots are taken frequently on large objects.
  - Caretakers must track Originator lifecycles to avoid retaining obsolete snapshots in memory.

---

### 20. Observer
- **Intent:** Define a **one-to-many** dependency between objects so that when one object (**Subject / Publisher**) changes state, all its dependents (**Observers / Subscribers**) are notified and updated automatically.
- **UML Structure:**
```mermaid
classDiagram
    class Subject {
        -observers : List~Observer~
        +subscribe(o : Observer)
        +unsubscribe(o : Observer)
        +notifyAll()
    }
    class Observer {
        <<interface>>
        +update(data)
    }
    class ConcreteObserverA {
        +update(data)
    }
    class ConcreteObserverB {
        +update(data)
    }
    Subject o--> Observer : notifies *
    Observer <|.. ConcreteObserverA
    Observer <|.. ConcreteObserverB
```
- **Advantages:**
  - Loose coupling: Subject knows only the `Observer` interface, allowing new subscribers at runtime (**OCP**).
  - Clean event-driven / reactive broadcasting architecture.
- **Disadvantages:**
  - **Lapsed Listener problem** (memory leaks) if subscribers forget to unsubscribe.
  - Notification order is generally unspecified; cascading observer updates can be tricky to debug or cause infinite update cycles.

---

### 21. State
- **Intent:** Allow an object to **alter its behavior when its internal state changes** — making the object appear to change its class — and letting concrete states manage transitions.
- **UML Structure:**
```mermaid
classDiagram
    class Context {
        -state : State
        +setState(s : State)
        +request()
    }
    class State {
        <<interface>>
        +handle(ctx : Context)
    }
    class ConcreteStateA {
        +handle(ctx : Context)
    }
    class ConcreteStateB {
        +handle(ctx : Context)
    }
    Context o--> State : current state
    State <|.. ConcreteStateA
    State <|.. ConcreteStateB
    ConcreteStateA ..> ConcreteStateB : transitions to
```
- **Key code:**
```java
interface OrderState { void pay(Order ctx); void ship(Order ctx); }
class PendingState implements OrderState {
    public void pay(Order ctx)  { ctx.setState(new PaidState()); }
    public void ship(Order ctx) { throw new IllegalStateException("Pay first!"); }
}
```
- **Advantages:**
  - Eliminates giant, duplicated `if/else` or `switch(state)` blocks across methods.
  - Isolates each state's behavior into its own class (**SRP**) and makes adding new states clean (**OCP**).
- **Disadvantages:**
  - Overkill if a state machine only has 2–3 simple states that rarely change.
  - Transition logic scattered across concrete State classes can create coupling between states.

---

### 22. Strategy
- **Intent:** Define a family of **interchangeable algorithms**, encapsulate each one in its own class, and make them **swappable at runtime** independently of the clients using them.
- **UML Structure:**
```mermaid
classDiagram
    class Context {
        -strategy : Strategy
        +setStrategy(s : Strategy)
        +execute()
    }
    class Strategy {
        <<interface>>
        +execute(data)
    }
    class ConcreteStrategyA {
        +execute(data)
    }
    class ConcreteStrategyB {
        +execute(data)
    }
    Context o--> Strategy : delegates algorithm
    Strategy <|.. ConcreteStrategyA
    Strategy <|.. ConcreteStrategyB
```
- **Advantages:**
  - Swap algorithms dynamically at runtime via **composition over inheritance**.
  - Isolates algorithm implementation details and eliminates conditional algorithm branches (**OCP** & **SRP**).
- **Disadvantages:**
  - Clients must be aware of the differences between strategies to choose the right one.
  - Increases class count (though in modern languages, simple strategies can often be replaced by lambdas/functions).

---

### 23. Template Method
- **Intent:** Define the **skeleton of an algorithm** in a base class operation, deferring specific variable steps to subclasses without letting them change the overall algorithm structure.
- **UML Structure:**
```mermaid
classDiagram
    class AbstractClass {
        <<abstract>>
        +templateMethod() final
        #step1()
        #step2()*
        #hook()
    }
    class ConcreteClassA {
        #step2()
        #hook()
    }
    class ConcreteClassB {
        #step2()
    }
    AbstractClass <|-- ConcreteClassA
    AbstractClass <|-- ConcreteClassB
```
- **Key code:**
```java
abstract class DataMiner {
    public final void mine(String path) {
        openFile(path);
        extractData();
        parseData();
        closeFile();
    }
    protected abstract void extractData(); // required override
    protected void parseData() { /* optional hook */ }
}
```
- **Advantages:**
  - Eliminates duplicate boilerplate by pulling invariant workflow code into a single superclass.
  - Enforces a strict execution sequence via the **Hollywood Principle** (*"Don't call us, we'll call you"*).
- **Disadvantages:**
  - Relies on static **inheritance** — subclasses are locked into the base skeleton and cannot swap steps dynamically at runtime.
  - Can violate the **Liskov Substitution Principle** if a subclass suppresses a default step unexpectedly; hard to maintain if the template has too many steps.

---

### 24. Visitor
- **Intent:** Represent a **new operation** to be performed on the elements of an object structure without modifying the classes of the elements on which it operates (achieved via **Double Dispatch**).
- **UML Structure:**
```mermaid
classDiagram
    class Visitor {
        <<interface>>
        +visitElementA(a : ElementA)
        +visitElementB(b : ElementB)
    }
    class ConcreteVisitor {
        +visitElementA(a : ElementA)
        +visitElementB(b : ElementB)
    }
    class Element {
        <<interface>>
        +accept(v : Visitor)
    }
    class ElementA {
        +accept(v : Visitor)
    }
    class ElementB {
        +accept(v : Visitor)
    }
    Visitor <|.. ConcreteVisitor
    Element <|.. ElementA
    Element <|.. ElementB
    Element ..> Visitor : accepts
    Visitor ..> ElementA : visits
    Visitor ..> ElementB : visits
```
- **Key code:**
```java
interface Shape { void accept(ShapeVisitor v); }
class Circle implements Shape {
    public void accept(ShapeVisitor v) { v.visitCircle(this); } // Double dispatch!
}
```
- **Advantages:**
  - Adding **new operations** across a whole hierarchy is effortless — just create one new Visitor class (**OCP**).
  - Keeps unrelated auxiliary operations (e.g., XML export, billing, validation) cleanly separated from core domain classes (**SRP**).
- **Disadvantages:**
  - Adding a **new Element class** is painful — you must update the `Visitor` interface and *every* concrete Visitor implementation.
  - Visitors may lack access to private fields/methods of the elements they inspect (forcing wider visibility).

---

## Professor's Exam Trap Sheet: Don't Confuse These!

### 1. The Structural "Wrappers" (Most Tested!)

| Pattern | Same Interface as Wrapped? | Primary Intent | UML Clue |
| :--- | :---: | :--- | :--- |
| **Adapter** | **No** (translates A → B) | Fix interface incompatibility | Implements `Target`, holds ref to unrelated `Adaptee` |
| **Decorator** | **Yes** | Stack/add extra **behavior** dynamically | `BaseDecorator` both implements AND wraps `Component` (`1`) |
| **Proxy** | **Yes** | **Control access** (lazy, auth, cache, remote) | `Proxy` & `RealService` implement `Service`; `Proxy` holds `RealService` |
| **Facade** | **No** (new simple API) | Simplify a **multi-class subsystem** | Single `Facade` with outgoing arrows to 3+ subsystem classes |
| **Bridge** | Split into 2 hierarchies | Let abstraction & implementation vary separately | Two separate inheritance trees linked by `Abstraction o--> Impl` |

### 2. Identical / Near-Identical UML Traps
- **Strategy vs. State:** Virtually identical UML (`Context o--> Interface` + concrete implementations). Tell them apart by **transitions**: in **State**, concrete states often have arrows/dependencies to each other (`StateA ..> StateB`) and trigger `ctx.setState(...)`; in **Strategy**, strategies are completely independent.
- **Composite vs. Decorator:** Both implement `Component` and hold a reference back to `Component`. **Composite** has a **1-to-many (`*`)** list of children (`List<Component>`) + `add()/remove()`; **Decorator** wraps **strictly 1** `wrappee` and adds subclasses on top of `BaseDecorator`.
- **Chain of Responsibility vs. Decorator:** Both chain objects recursively. **Chain of Responsibility** has a self-loop (`Handler o--> Handler : next`) where any handler can **short-circuit**; **Decorator** wraps a base `Component` to layer behavior transparently.
- **Factory Method vs. Template Method:** Factory Method is actually a specialization of Template Method! Both use inheritance with an abstract method called by the base class, except Factory Method's abstract step specifically **instantiates and returns a Product**.
- **Singleton vs. Flyweight vs. Object Pool:**
  - *Singleton*: Strictly **1** global instance (self-referencing static field).
  - *Flyweight*: **Many** shared **immutable** instances cached in a `FlyweightFactory`.
  - *Object Pool*: Bounded pool of **mutable** reusable objects checked out exclusively (`acquire`/`release`) and reset on return.

---

## Running & Deploying the Quiz

### Locally
Open [`quiz/index.html`](quiz/index.html) directly in any browser — zero build step, works 100% offline (including all UML diagrams!).

### On GitHub Pages
This repository includes [`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml) to automatically publish the `quiz/` folder whenever you push to `main`:

1. Create a GitHub repository and push:
   ```bash
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git push -u origin main
   ```
2. In GitHub, go to **Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**.
3. Open `https://<your-username>.github.io/<your-repo>/` on desktop or phone!
