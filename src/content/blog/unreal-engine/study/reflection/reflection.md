---
title: "反射模型与核心类型"
description: "本文介绍了什么是反射，核心类的继承关系，以及历史上 UObject 与 UProperty 的问题。"
publishedAt: 2026-10-21
tags: ["Unreal Engine","源码解读" , "反射系统", "UObject", "FField"]
draft: false
---

假设需要制作一个通用属性面板，需要同时支持角色武器技能等配置。

那么这个面板就需要知道这个对象它的类型是什么？有哪些可编辑的属性？应当在内存的什么位置读写。

反射系统的目的就是为这些问题提供一个统一的接口。 

## 类声明

```cpp
UCLASS(BlueprintType)
class UReflectionHero : public UObject
{
    GENERATED_BODY()

public:
    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category="Hero")
    float Health = 100.f;

    int32 InternalCounter = 0;

    UFUNCTION(BlueprintCallable, Category="Hero")
    void Heal(float Amount);
};
```

对于 C++ 的编译器来说，它能看到成员变量、函数，并且访问规则、内存布局等，都遵循 C++。 

对于反射系统来说， Health 和 Heal 需要额外生成描述，需要进行反射属性注册。

![UClass、CDO 与实例关系图：HeroA 与 HeroB 共享同一个 UClass 描述，UClass 通过 ClassDefaultObject 持有默认对象 CDO](./reflection.assets/uclass-instances-cdo.svg)

简化关系图：CDO 由类持有；两个实例共享类描述，但不共享 Health 的存储空间。

### UClass、CDO、实例

```cpp
/** The class default object; used for delta serialization and object initialization */
TObjectPtr<UObject> UClass::ClassDefaultObject;
```

ClassDefaultObject 是 UClass 中的成员，指向该类的默认对象（CDO）。

- UClass：描述这个类是什么。
- CDO：这个类的一份默认对象。
- 普通实例：游戏里某个具体对象。

**一个实例的创建过程：**

1. 首先加载并注册反射信息，创建一个 UClass。
2. 引擎为该 UClass 创建一个类的默认对象 CDO，用来保存该类的默认值。
3. 创建实例，根据 CDO 初始化属性，然后进行实例自身的属性修改。 

实例是根据 UClass 创建的具体对象。对于 Actor，实例可以放置在关卡中，也可以在运行时动态生成。

再看一个示例

```cpp
void AStudyCharacter::BeginPlay()
{
    Super::BeginPlay();

    // 当前实例的名称
    UE_LOG(LogTemp, Warning, TEXT("Instance: %s"),
        *GetName());

    // 当前实例所属的运行时类
    UE_LOG(LogTemp, Warning, TEXT("Runtime Class: %s"),
        *GetClass()->GetName());

    // C++ 原生类对应的 UClass
    UE_LOG(LogTemp, Warning, TEXT("Native Class: %s"),
        *AStudyCharacter::StaticClass()->GetName());

    // 当前运行时类的 CDO
    UE_LOG(LogTemp, Warning, TEXT("CDO: %s"),
        *GetClass()->GetDefaultObject()->GetName());
}
```

输出结果：

```
Instance: BP_ThirdPersonCharacter_C_0
Runtime Class: BP_ThirdPersonCharacter_C
Native Class: StudyCharacter
CDO: Default__BP_ThirdPersonCharacter_C
```

## 核心类型关系

```cpp
UObject
└── UField
    ├── UStruct
    │   ├── UClass
    │   ├── UScriptStruct
    │   └── UFunction
    └── UEnum

FField                         ← 另一套继承体系
└── FProperty
    ├── FNumericProperty
    │   └── 数值属性具体类型
    ├── FBoolProperty
    ├── FObjectPropertyBase
    ├── FStructProperty
    ├── FArrayProperty
    └── ……
```

UObject：接入 UE 对象系统的基础对象。

UField：UObject 体系内反射字段的基础描述。

UStruct：组织属性并描述一段数据布局的技术描述。 

UClass：描述 UObject 类。

UScriptStruct：描述反射结构体。

UFunction：描述可通过反射调用的函数。

UEnum：描述枚举项与枚举值。

FProperty：描述一个属性及其操作方式。

### 为什么 UFunction 也继承 UStruct？

函数的一次调用有一块参数内存。例如：

```cpp
float GetFloatValue(float InTime);
```

可以用这样的布局描述输入和输出：

```cpp
struct Parameters
{
    float InTime;
    float ReturnValue;
};
```

函数同样需要“有哪些字段、字段类型是什么、偏移是多少”。这正是 UStruct 所能提供的。

### UStruct 里为什么同时有 Children 和 ChildProperties？

```cpp
UCLASS(BlueprintType)
class UReflectionHero : public UObject
{
    GENERATED_BODY()

public:
    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category="Hero")
    float Health = 100.f;

    int32 InternalCounter = 0;

    UFUNCTION(BlueprintCallable, Category="Hero")
    void Heal(float Amount);
};
```

前面已经看到，`UReflectionHero` 的 UClass 保存了 `Health` 的属性描述和 `Heal` 的函数描述。

接下来就有一个具体问题：**这些描述在 UClass 内部怎样组织起来，供引擎查找和遍历？**

UClass 从 UStruct 继承了两个链表入口：

```cpp
/** Pointer to start of linked list of child fields */
TObjectPtr<UField> Children;

/** Pointer to start of linked list of child fields */
FField* ChildProperties;
```

UReflectionHero 对应的 UClass:

- Children -> Heal 的 UFunction

- ChildProperties -> Health 的 FFloatProperty

Heal 对应的 UFunction(同样继承自 UStruct)

- ChildProperties -> Amount 的 FFloatProperty

> 早期 UE4 当中，UProperty 描述属性，继承自 UField，因而可以和函数描述一起挂在 Children 上，这会导致每一份属性都作为 UObject 进行管理，增加 GC 的开销。
>
> 现在将原来的 UProperty 分到另一条链上，这样需要管理的 UObject 数量会减少。 
>
> ```cpp
> UPROPERTY()
> float Health = 100.f;
> 
> UPROPERTY()
> UObject* Target = nullptr;
> ```
> 这里的 Health 就无需 UObject 管理逻辑，但这里的 Target 仍然需要。 

### USTRUCT 实例不是 UObject

这里需要区分一下，USTRUCT 并不是继承 UObject 的 UStruct。