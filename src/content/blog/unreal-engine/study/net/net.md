---
title: "Unreal Engine 网络基础架构"
description: "UE 网络基础架构讲解"
publishedAt: 2026-12-18
tags:
  - Unreal Engine
  - Net
draft: false
---

持续建设中...

## 网络架构

虚幻引擎默认采用的是基于权威服务器的 C/S 架构。

它的核心机制可以简单归纳：
- 服务器拥有游戏状态的绝对控制权，所有的核心逻辑判定都是在服务器执行的。
- 客户端本质上是服务器状态的投影，负责采集玩家的输入发送给服务器，以及接收服务器下发的状态数据进行渲染表现。

![独立服务器由 A、B 远程连接，监听服务器由玩家 A 托管，玩家 B 远程连接](./net.assets/server-modes.svg)

### Dedicated Server

Dedicated Server（专用服务器）的特点是运行在远程机房或云端的独立进程，它不负责渲染，没有本地玩家，属于纯逻辑运算。

好处就是所有玩家通过网络连接它，网络延迟相对公平，没有本地渲染的开销，可以全部用于逻辑计算，以承载更多的玩家，不会因某个玩家的退出而导致对局中断。

适用于强竞技性、大规模多人在线游戏。

### Listen Server

由一台玩家的主机同时承担服务器和客户端的任务。

好处就是部署和连接成本较低，但存在明显的主机优势，因为零延迟，但对主机配置要求较高，需同时负责逻辑以及渲染，并且主机玩家掉线会导致对局中断。

适用场景就是局域网联机、小型游戏。

### NetMode

网络模式，用于描述当前游戏实例处于什么运行环境。

`NM_Standalone`：单机模式，纯本地运行，不涉及网络连接，所有逻辑在本地执行。

`NM_DedicatedServer`：专用服务器模式，无渲染纯逻辑的独立服务端进程，没有本地玩家。

`NM_ListenServer`：监听服务器模式，某一台客户端兼任服务器，既由本地玩家渲染，又负责其他连入客户端的逻辑。

`NM_Client`：客户端模式，连接服务器的客户端，负责采集输入、发送和接收请求、渲染表现。

### NetRole

网络角色是对象级别的概念，用来描述一个 `Actor` 在当前端拥有怎样的控制权。

在 UE 中，每个 `Actor` 都拥有两个网络角色属性，分别是 `LocalRole` 和 `RemoteRole`，它们是相对于当前运行端而言的。

`LocalRole` 表示这个 `Actor` 在当前端是什么角色。

`RemoteRole` 表示这个 `Actor` 在对端是什么角色。

#### Role 的类型

`ROLE_Authority`：权威端，拥有该 `Actor` 的绝对控制权，负责核心逻辑的计算和状态同步。通常网络同步的 `Actor` 在服务器上都是 `Authority`；如果是一个仅在客户端本地生成的纯表现 `Actor`，它在客户端上也是 `Authority`。

`ROLE_AutonomousProxy`：自主代理，通常指客户端正在控制的 `Pawn`。它虽然没有权威性，但可以执行客户端预测，并且可以向服务端发送 RPC 调用。

`ROLE_SimulatedProxy`：模拟代理，指其他玩家的 `Pawn` 或场景中受服务器控制的同步物体。客户端不能直接控制它，只能接收服务端下发的状态数据，模拟它的表现。

`ROLE_None`：不参与网络同步的默认状态。

![玩家 A 的 Pawn 在服务器是 Authority，在客户端 A 是 AutonomousProxy，在客户端 B 是 SimulatedProxy](./net.assets/pawn-roles.svg)

> 为什么代理要拆分成 `AutonomousProxy` 和 `SimulatedProxy` 两种？
> 
> 主要目的是为了兼顾操作手感以及带宽性能的消耗：
> - 玩家控制的自主代理需要极低的响应延迟，因此赋予它客户端预测、服务器校正以及 RPC 调用的能力。
> - 其他玩家的模拟代理只需要在视觉表现上平滑即可，因此无需额外的预测矫正逻辑，这样可以极大地节省带宽与性能的损耗。

## Ownership

在网络同步过程中，Ownership 详细描述的是一个 `Actor` 归属于哪个客户端的连接（所有权）。

### Owner Chain

在 UE 中，每个 `Actor` 都有一个 `Owner` 指针。引擎需要判断某个 `Actor` 属于哪个客户端时，会调用 `GetNetConnection`，沿着 `Owner` 指针不断向上追溯，直到找到第一个直接拥有 `NetConnection` 的 `Actor`。对于玩家操纵的角色，通常是 `PlayerController`。

- 武器（`Weapon`）→ `Owner` 是角色（`Character`）→ `Owner` 是 `PlayerController` → 绑定客户端 A 的 `UNetConnection`
- 场景中的门、宝箱，它的 `Owner` 为空，因此它就不属于任何一个客户端。

### 核心作用

1. 决定 RPC 调用权限。
    - 客户端只能对自己拥有的 `Actor` 发起 Server RPC 调用。
    - 如果客户端对没有所有权的 `Actor` 调用 Server RPC，则会被丢弃。
    - 服务器调用 Client RPC 时，正是通过 `Actor` 的 Owner Chain 找到对应的 `UNetConnection` 把消息传递给客户端。
2. 控制条件属性同步。配合 `DOREPLIFETIME_CONDITION` 实现精准的同步控制。
    - 对于 `COND_OwnerOnly`，仅同步给拥有者。
    - 对于 `COND_SkipOwner`，它会跳过拥有者，仅同步给其他客户端。
3. 影响网络相关性。在默认的相关性判断中，如果一个 `Actor` 的 `Owner` 是当前客户端，那么会被判定为强相关，即使超出了裁剪范围，也会保持同步，确保玩家自己的关键对象，比如召唤物、装备道具，不会莫名消失。

### 实际场景

“场景里有一扇门（或宝箱），玩家靠近按 F 想打开它，如果直接在门的 `Actor` 上调用 Server RPC 为什么会失败？工程中怎么解决？”

因为场景里的门没有 `Owner`，客户端不具备它的所有权。

通常是给客户端的 `PlayerController` 提供一个交互的 RPC 调用，将门的指针传给服务器，再由服务器校验合法性，然后将结果返回。

![玩家通过自己的 PlayerController 发起开门请求，服务器校验后将门的状态复制给相关客户端](./net.assets/door-interaction.svg)

## 属性同步

在 UE 中，属性同步是单向的，只能由服务器同步到客户端，实现网络同步通常需要以下步骤：

1. 开启 Actor 的复制开关：在 Actor 的构造函数中设置 bReplicates = true;（如果是组件 UActorComponent，则调用 SetIsReplicatedByDefault(true);，且其所属的 Actor 也必须开启 bReplicates）。
2. 标记同步属性：在头文件中，使用 UPROPERTY(Replicated) 或 UPROPERTY(ReplicatedUsing = OnRep_函数名) 宏标记需要同步的成员变量。
3. 注册同步列表：重写虚函数 GetLifetimeReplicatedProps(TArray<FLifetimeProperty>& OutLifetimeProps) const，调用父类实现后，使用 DOREPLIFETIME(类名, 变量名)（或带条件的 DOREPLIFETIME_CONDITION）将变量注册进去。

### 条件属性同步

默认情况下，使用 DOREPLIFETIME 注册的属性一旦在服务器上发生变化，就会同步给所有对该 Actor 网络相关的客户端。

而在实际项目中，很多数据并不需要广播给所有人。通过使用不同的同步条件，精细化控制同步的范围与时机。 

常见的有：

- COND_OwnerOnly：只同步给拥有该 Actor 所有权（Owner 链条指向自己）的客户端。如背包物品、金币数量。
- COND_SkipOwner：同步给除了拥有者以外的所有其他相关客户端。用于本地已经通过输入或预测处理过、不需要服务器回传覆盖的数据。
- COND_InitialOnly：每个客户端的 ActorChannel 首次同步时发送当前服务端值。常用于生成后基本不变的静态配置数据，如角色外观 ID、阵营 ID。
- COND_SimulatedOnly：只同步给 LocalRole == ROLE_SimulatedProxy 的客户端。常用于给旁观者做平滑插值或表现模拟的数据。
- COND_Custom：自定义条件。配合重写 PreReplication() 函数和 DOREPLIFETIME_ACTIVE_OVERRIDE 宏。

![常见属性同步条件在客户端 A、客户端 B 与后续变更上的范围和时机对比](./net.assets/replication-conditions.svg)

代码示例：

```cpp
void USwAttributeSet::GetLifetimeReplicatedProps(TArray<FLifetimeProperty>& OutLifetimeProps) const
{
	Super::GetLifetimeReplicatedProps(OutLifetimeProps);

	// 选择 REPNOTIFY_Always，保证只要服务端下发属性，则触发
	DOREPLIFETIME_CONDITION_NOTIFY(USwAttributeSet, Stamina, COND_None, REPNOTIFY_Always);
	DOREPLIFETIME_CONDITION_NOTIFY(USwAttributeSet, MaxStamina, COND_None, REPNOTIFY_Always);
	DOREPLIFETIME_CONDITION_NOTIFY(USwAttributeSet, Mana, COND_None, REPNOTIFY_Always);
	DOREPLIFETIME_CONDITION_NOTIFY(USwAttributeSet, MaxMana, COND_None, REPNOTIFY_Always);
}
```

### Replicated 和 ReplicatedUsing（RepNotify）

- Replicated（纯数据同步）：仅负责将服务器上的变量值同步并覆盖到客户端，客户端静默更新数据，不会触发任何回调。
- ReplicatedUsing（RepNotify，带回调的同步）：当服务器修改该变量、且新值同步到达客户端时，客户端会自动触发这个回调函数。

> C++ 中：服务器修改了 ReplicatedUsing 变量，不会自动触发服务器本地的 OnRep 函数，只有客户端在收到网络同步后才会触发。
> 如果在 Listen Server（监听服务器） 模式下，主机既是服务器又是本地玩家，为了保证主机也能触发表现更新，必须在服务器修改变量后手动调用一次 OnRep 函数。
> 
> 蓝图中：在蓝图里对一个 RepNotify 变量执行 Set 节点赋值时，引擎底层会自动在本地（包括服务器和客户端）隐式调用一次 OnRep 函数。

代码示例：

```cpp
UPROPERTY(BlueprintReadOnly, ReplicatedUsing=OnRep_Health, Category="Attribute")
FGameplayAttributeData Health;
SW_ATTRIBUTE_ACCESSORS(USwAttributeSet, Health)


UPROPERTY(Replicated)
double SpawnServerTime = 0.;
```

### OnRep_

UE 支持在 OnRep 函数的参数列表中传入一个与该变量同类型的参数，会自动保存旧值：

```cpp
UFUNCTION()
void OnRep_Health(float OldHealth);
```

UE 的属性同步采用“脏对比”机制，服务器会对比当前值与上一次同步的值，只有值确实发生变化时才会下发并触发客户端的 OnRep。如必须触发，则设置同步状态为 `REPNOTIFY_Always`：

```cpp
DOREPLIFETIME_CONDITION_NOTIFY(类名, 变量名, COND_None, REPNOTIFY_Always)
```

## 底层实现

### 网络架构层级

#### UNetDriver（网络驱动）

引擎的网络控制中心，负责管理底层的 Socket 收发、维护所有的客户端连接以及网络 Tick。 

#### UNetConnection（网络连接）

它代表了服务端与客户端的一条逻辑连接。它负责底层 Packet 的组装、序列号管理、ACK 确认以及丢包判定。 

#### UChannel（通道）

每条连接内部会划分为多个逻辑通道，用于隔离不同类型的数据流，防止相互阻塞。常见的通道有： 

- UControlChannel：处理连接握手、登录验证、地图切换等系统级控制消息。
- UActorChannel：每个需要网络同步的 Actor 在该连接上对应一个独立的 ActorChannel，负责该 Actor 的属性同步与 RPC。
- UVoiceChannel：专门用于传输语音数据。

![传统复制中，服务端的 UNetDriver 管理多条连接，同一扇门在每条相关连接上有独立的 UActorChannel](./net.assets/driver-connections.svg)

### 传输协议

UE 的网络层默认使用的是 UDP 协议，核心原因在于实时多人游戏对低延迟的极致要求，而 TCP 机制与游戏场景存在天然冲突。 

- **避免对头阻塞**：由于 TCP 严格采用整条链接数据按序到达，如果期间中间丢了一个包，那么已经到达的数据会卡在缓冲区等待重传。 
- **避免无意义的旧数据重传**：在游戏中大量的数据，例如位置、朝向，如果发生丢包，则使用新包覆盖即可，重传反而会导致表现扭曲。 
- **传输可控性**：由于 TCP 在拥塞控制以及慢启动等机制是由操作系统内核完成的，引擎无法进行准确干预，因此采用 UDP，在应用层实现一套可靠与不可靠共存的传输机制。 

#### 可靠 UDP 传输

1. 序列号。UNetConnection 发出的每一个 UDP 数据包里面都会携带一个递增的序列号，接收端通过比对序列号就能察觉是否有丢失。 

2. ACK/NAK 确认机制。接收端收到数据包之后，会在回包中附带确认信息ACK，告知发送端哪些 Packet 已经成功送达，哪些包丢失 NAK。 

3. Bunch（数据块）与分包/合包。各个 UChannel 产生的业务数据称为 Bunch。发送时，UNetConnection 会把多个小的 Bunch 打包成一个 Pakct 进行发送，以**减少包头开销**。如果单个 Bunch 超过了最大传输单元，则会被标记分片进行分包。接收端收集分片，再进行重新拼接。 

4. 通道级可靠序列号与重传。对于标记为**可靠**的 Bunch，每个 UChannel 会独立维护一套递增的可靠序列号（OutReliable / InReliable），并将已发送且未收到 ACK 的可靠 Bunch 缓存在发送队列中。 一旦收到 NAK 或超时未确认，则发送端会从缓冲区中取出这些可靠的 Bunch 打包重传。 接收端则依据 UnReliable 保证可靠消息严格按序到达，对于乱序到达的先暂存,等前序包到后再依次处理。 

![Packet 41 丢失后，发送端根据确认信息将可靠 Bunch 7 放入新包重传，不可靠 Bunch 不重传](./net.assets/reliable-bunch.svg)

> **既然 UE 在应用层也做了重传和按序交付，那它和 TCP 相比，究竟是怎么缓解‘队头阻塞’的？**
>
> 第一，UE 在应用层进行了数据分级，对于 UnReliable 数据，若丢包，则直接丢弃，永远不会阻塞后续的数据。
> 
> 第二，通道隔离，TCP 阻塞的是整个连接，而 UE 的可靠队列是挂在各个 UChannel 下的，如果某个可靠消息丢失，也只会阻塞单一通道，不会影响其他的通道进行数据传输。 

> **为什么高频调用 Reliable RPC 会导致客户端掉线（Reliable Buffer Overflow）？**
>
> 每个 UChannel 用来暂存已发送但未收到确认的，可靠缓冲区是有限的。因此，如果在短时间内高频进行 Reliable RPC，一旦遭遇网络阻塞或丢包，那么未确认的 Bunch 会迅速填满缓冲区。UE 会判定该连接无法恢复可靠状态，则主动断开客户端的连接。 