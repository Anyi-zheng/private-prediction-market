import { expect } from "chai";
import { ethers } from "hardhat";

describe("PredictionMarketManager", function () {
  enum MarketStatus {
    Created,
    Open,
    Closed,
    Canceled,
    Resolved
  }

  async function deployFixture() {
    const [creator, resolver, other] = await ethers.getSigners();
    const PredictionMarketManager = await ethers.getContractFactory(
      "PredictionMarketManager"
    );
    const manager = await PredictionMarketManager.deploy();
    await manager.waitForDeployment();

    async function futureCloseTime(secondsFromNow = 3600) {
      const latest = await ethers.provider.getBlock("latest");
      if (!latest) {
        throw new Error("latest block not available");
      }
      return latest.timestamp + secondsFromNow;
    }

    async function createMarket(closeTime?: number) {
      const marketId = await manager.marketCount();
      const resolvedCloseTime = closeTime ?? (await futureCloseTime());
      const tx = await manager
        .connect(creator)
        .createMarket(
          "Will the demo pass?",
          "Resolver uses the final demo result.",
          resolvedCloseTime,
          resolver.address
        );
      await tx.wait();
      return { marketId, closeTime: resolvedCloseTime };
    }

    return {
      manager,
      creator,
      resolver,
      other,
      createMarket,
      futureCloseTime
    };
  }

  it("creates a market in Created status", async function () {
    const { manager, creator, resolver, createMarket } = await deployFixture();

    const { closeTime } = await createMarket();
    const market = await manager.markets(0);

    expect(await manager.marketCount()).to.equal(1n);
    expect(market.creator).to.equal(creator.address);
    expect(market.resolver).to.equal(resolver.address);
    expect(market.question).to.equal("Will the demo pass?");
    expect(market.resolutionRules).to.equal(
      "Resolver uses the final demo result."
    );
    expect(market.closeTime).to.equal(BigInt(closeTime));
    expect(market.status).to.equal(BigInt(MarketStatus.Created));
    expect(market.outcome).to.equal(false);
  });

  it("emits lifecycle events through create, open, close, and resolve", async function () {
    const { manager, creator, resolver, futureCloseTime } = await deployFixture();
    const closeTime = await futureCloseTime();

    await expect(
      manager
        .connect(creator)
        .createMarket(
          "Will the demo pass?",
          "Resolver uses the final demo result.",
          closeTime,
          resolver.address
        )
    )
      .to.emit(manager, "MarketCreated")
      .withArgs(
        0,
        creator.address,
        resolver.address,
        "Will the demo pass?",
        closeTime
      );

    await expect(manager.connect(creator).openMarket(0))
      .to.emit(manager, "MarketOpened")
      .withArgs(0);

    await ethers.provider.send("evm_setNextBlockTimestamp", [closeTime]);
    await expect(manager.connect(resolver).closeMarket(0))
      .to.emit(manager, "MarketClosed")
      .withArgs(0);

    await expect(manager.connect(resolver).resolveMarket(0, true))
      .to.emit(manager, "MarketResolved")
      .withArgs(0, true);

    const market = await manager.markets(0);
    expect(market.status).to.equal(BigInt(MarketStatus.Resolved));
    expect(market.outcome).to.equal(true);
  });

  it("allows resolver to cancel an unresolved market", async function () {
    const { manager, resolver, createMarket } = await deployFixture();
    const { marketId } = await createMarket();

    await expect(manager.connect(resolver).cancelMarket(marketId))
      .to.emit(manager, "MarketCanceled")
      .withArgs(marketId);

    const market = await manager.markets(marketId);
    expect(market.status).to.equal(BigInt(MarketStatus.Canceled));
  });

  it("places an encrypted bet on the open market", async function () {
    const { manager, creator, other, createMarket } = await deployFixture();
    const { marketId } = await createMarket();
    const encryptedSide = "0x1234";
    const encryptedAmount = "0xabcd";

    await manager.connect(creator).openMarket(marketId);

    await expect(manager.connect(other).placeBet(marketId, encryptedSide, encryptedAmount))
      .to.emit(manager, "BetPlaced")
      .withArgs(0, marketId, other.address, encryptedSide, encryptedAmount);

    const bet = await manager.bets(0);
    expect(await manager.betCount()).to.equal(1n);
    expect(bet.bettor).to.equal(other.address);
    expect(bet.marketId).to.equal(marketId);
    expect(bet.encryptedSide).to.equal(encryptedSide);
    expect(bet.encryptedAmount).to.equal(encryptedAmount);
    expect(bet.claimed).to.equal(false);
  });

  it("rejects placing an encrypted bet when the market is not open", async function () {
    const { manager, other, createMarket } = await deployFixture();
    const { marketId } = await createMarket();

    await expect(
      manager.connect(other).placeBet(marketId, "0x1234", "0xabcd")
    ).to.be.revertedWithCustomError(manager, "InvalidMarketStatus");
  });

  it("places an encrypted bet on the specified open market", async function () {
    const { manager, creator, resolver, other, createMarket, futureCloseTime } =
      await deployFixture();
    const { marketId } = await createMarket();
    const secondCloseTime = await futureCloseTime();
    const encryptedSide = "0x5678";
    const encryptedAmount = "0xcafe";

    await manager
      .connect(creator)
      .createMarket(
        "Will the second demo pass?",
        "Resolver uses the second final demo result.",
        secondCloseTime,
        resolver.address
      );
    await manager.connect(creator).openMarket(marketId);

    await expect(manager.connect(other).placeBet(marketId, encryptedSide, encryptedAmount))
      .to.emit(manager, "BetPlaced")
      .withArgs(0, marketId, other.address, encryptedSide, encryptedAmount);

    const bet = await manager.bets(0);
    expect(bet.marketId).to.equal(marketId);
  });

  it("rejects placing an encrypted bet on a missing market", async function () {
    const { manager, other } = await deployFixture();

    await expect(
      manager.connect(other).placeBet(0, "0x1234", "0xabcd")
    ).to.be.revertedWithCustomError(manager, "MarketDoesNotExist");
  });

  it("rejects invalid market creation inputs", async function () {
    const { manager, creator, resolver } = await deployFixture();
    const latest = await ethers.provider.getBlock("latest");
    if (!latest) {
      throw new Error("latest block not available");
    }

    await expect(
      manager
        .connect(creator)
        .createMarket("", "Rules", latest.timestamp + 3600, resolver.address)
    ).to.be.revertedWithCustomError(manager, "EmptyQuestion");

    await expect(
      manager
        .connect(creator)
        .createMarket("Question", "", latest.timestamp + 3600, resolver.address)
    ).to.be.revertedWithCustomError(manager, "EmptyResolutionRules");

    await expect(
      manager
        .connect(creator)
        .createMarket("Question", "Rules", latest.timestamp, resolver.address)
    ).to.be.revertedWithCustomError(manager, "InvalidCloseTime");

    await expect(
      manager
        .connect(creator)
        .createMarket(
          "Question",
          "Rules",
          latest.timestamp + 3600,
          ethers.ZeroAddress
        )
    ).to.be.revertedWithCustomError(manager, "InvalidResolver");
  });

  it("enforces lifecycle permissions and status transitions", async function () {
    const { manager, creator, resolver, other, createMarket, futureCloseTime } =
      await deployFixture();
    const { marketId } = await createMarket();

    await expect(
      manager.connect(other).openMarket(marketId)
    ).to.be.revertedWithCustomError(manager, "NotCreator");

    await manager.connect(creator).openMarket(marketId);

    await expect(
      manager.connect(creator).openMarket(marketId)
    ).to.be.revertedWithCustomError(manager, "InvalidMarketStatus");

    await expect(
      manager.connect(other).cancelMarket(marketId)
    ).to.be.revertedWithCustomError(manager, "NotResolver");

    await expect(
      manager.connect(resolver).resolveMarket(marketId, true)
    ).to.be.revertedWithCustomError(manager, "InvalidMarketStatus");

    await expect(
      manager.connect(other).closeMarket(marketId)
    ).to.be.revertedWithCustomError(manager, "CloseTimeNotReached");

    const closeTime = await futureCloseTime();
    await manager
      .connect(creator)
      .createMarket("Second market", "Second rules", closeTime, resolver.address);

    await expect(
      manager.connect(other).closeMarket(1)
    ).to.be.revertedWithCustomError(manager, "InvalidMarketStatus");
  });

  it("allows the bettor to claim once after the market resolves", async function () {
    const { manager, creator, resolver, other, createMarket } =
      await deployFixture();
    const { marketId, closeTime } = await createMarket();

    await manager.connect(creator).openMarket(marketId);
    await manager.connect(other).placeBet(marketId, "0x1234", "0xabcd");
    await ethers.provider.send("evm_setNextBlockTimestamp", [closeTime]);
    await manager.connect(resolver).closeMarket(marketId);
    await manager.connect(resolver).resolveMarket(marketId, true);

    await expect(manager.connect(other).claim(0))
      .to.emit(manager, "BetClaimed")
      .withArgs(0, marketId, other.address);

    expect((await manager.bets(0)).claimed).to.equal(true);

    await expect(
      manager.connect(other).claim(0)
    ).to.be.revertedWithCustomError(manager, "AlreadyClaimed");
  });

  it("rejects claim from non-bettor and on unresolved markets", async function () {
    const { manager, creator, resolver, other, createMarket } =
      await deployFixture();
    const { marketId, closeTime } = await createMarket();

    await manager.connect(creator).openMarket(marketId);
    await manager.connect(other).placeBet(marketId, "0x1234", "0xabcd");

    await expect(
      manager.connect(other).claim(99)
    ).to.be.revertedWithCustomError(manager, "BetDoesNotExist");

    await expect(
      manager.connect(creator).claim(0)
    ).to.be.revertedWithCustomError(manager, "NotBettor");

    await expect(
      manager.connect(other).claim(0)
    ).to.be.revertedWithCustomError(manager, "InvalidMarketStatus");

    await ethers.provider.send("evm_setNextBlockTimestamp", [closeTime]);
    await manager.connect(resolver).closeMarket(marketId);

    await expect(
      manager.connect(other).claim(0)
    ).to.be.revertedWithCustomError(manager, "InvalidMarketStatus");
  });

  it("allows the bettor to refund once after the market is canceled", async function () {
    const { manager, creator, resolver, other, createMarket } =
      await deployFixture();
    const { marketId } = await createMarket();

    await manager.connect(creator).openMarket(marketId);
    await manager.connect(other).placeBet(marketId, "0x1234", "0xabcd");
    await manager.connect(resolver).cancelMarket(marketId);

    await expect(manager.connect(other).refund(0))
      .to.emit(manager, "BetRefunded")
      .withArgs(0, marketId, other.address);

    expect((await manager.bets(0)).claimed).to.equal(true);

    await expect(
      manager.connect(other).refund(0)
    ).to.be.revertedWithCustomError(manager, "AlreadyClaimed");
  });

  it("rejects refund from non-bettor and on non-canceled markets", async function () {
    const { manager, creator, resolver, other, createMarket } =
      await deployFixture();
    const { marketId, closeTime } = await createMarket();

    await manager.connect(creator).openMarket(marketId);
    await manager.connect(other).placeBet(marketId, "0x1234", "0xabcd");

    await expect(
      manager.connect(other).refund(99)
    ).to.be.revertedWithCustomError(manager, "BetDoesNotExist");

    await expect(
      manager.connect(creator).refund(0)
    ).to.be.revertedWithCustomError(manager, "NotBettor");

    await expect(
      manager.connect(other).refund(0)
    ).to.be.revertedWithCustomError(manager, "InvalidMarketStatus");

    await ethers.provider.send("evm_setNextBlockTimestamp", [closeTime]);
    await manager.connect(resolver).closeMarket(marketId);
    await manager.connect(resolver).resolveMarket(marketId, true);

    await expect(
      manager.connect(other).refund(0)
    ).to.be.revertedWithCustomError(manager, "InvalidMarketStatus");
  });

  it("prevents resolving canceled markets and canceling resolved markets", async function () {
    const { manager, creator, resolver, createMarket } = await deployFixture();
    const { marketId, closeTime } = await createMarket();

    await manager.connect(creator).openMarket(marketId);
    await ethers.provider.send("evm_setNextBlockTimestamp", [closeTime]);
    await manager.connect(resolver).closeMarket(marketId);
    await manager.connect(resolver).resolveMarket(marketId, false);

    await expect(
      manager.connect(resolver).cancelMarket(marketId)
    ).to.be.revertedWithCustomError(manager, "InvalidMarketStatus");

    const { marketId: canceledMarketId } = await createMarket();
    await manager.connect(resolver).cancelMarket(canceledMarketId);

    await expect(
      manager.connect(resolver).resolveMarket(canceledMarketId, true)
    ).to.be.revertedWithCustomError(manager, "InvalidMarketStatus");
  });
});
