// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract PredictionMarketManager {
    enum MarketStatus {
        Created,
        Open,
        Closed,
        Canceled,
        Resolved
    }

    struct Market {
        address creator;
        address resolver;
        string question;
        string resolutionRules;
        uint256 closeTime;
        MarketStatus status;
        bool outcome;
    }

    struct Bet {
        address bettor;
        uint256 marketId;
        bytes encryptedSide;
        bytes encryptedAmount;
        bool claimed;
    }

    uint256 public marketCount;
    uint256 public betCount;

    mapping(uint256 marketId => Market) public markets;
    mapping(uint256 betId => Bet) public bets;

    event MarketCreated(
        uint256 indexed marketId,
        address indexed creator,
        address indexed resolver,
        string question,
        uint256 closeTime
    );
    event MarketOpened(uint256 indexed marketId);
    event MarketClosed(uint256 indexed marketId);
    event MarketCanceled(uint256 indexed marketId);
    event MarketResolved(uint256 indexed marketId, bool outcome);
    event BetPlaced(
        uint256 indexed betId,
        uint256 indexed marketId,
        address indexed bettor,
        bytes encryptedSide,
        bytes encryptedAmount
    );
    event BetClaimed(uint256 indexed betId, uint256 indexed marketId, address indexed bettor);
    event BetRefunded(uint256 indexed betId, uint256 indexed marketId, address indexed bettor);

    error EmptyQuestion();
    error EmptyResolutionRules();
    error InvalidResolver();
    error InvalidCloseTime();
    error MarketDoesNotExist();
    error InvalidMarketStatus(MarketStatus currentStatus);
    error CloseTimeNotReached();
    error NotCreator();
    error NotResolver();
    error BetDoesNotExist();
    error NotBettor();
    error AlreadyClaimed();

    modifier marketExists(uint256 marketId) {
        if (marketId >= marketCount) {
            revert MarketDoesNotExist();
        }
        _;
    }

    modifier betExists(uint256 betId) {
        if (betId >= betCount) {
            revert BetDoesNotExist();
        }
        _;
    }

    modifier onlyCreator(uint256 marketId) {
        if (msg.sender != markets[marketId].creator) {
            revert NotCreator();
        }
        _;
    }

    modifier onlyResolver(uint256 marketId) {
        if (msg.sender != markets[marketId].resolver) {
            revert NotResolver();
        }
        _;
    }

    function createMarket(
        string calldata question,
        string calldata resolutionRules,
        uint256 closeTime,
        address resolver
    ) external returns (uint256 marketId) {
        if (bytes(question).length == 0) {
            revert EmptyQuestion();
        }
        if (bytes(resolutionRules).length == 0) {
            revert EmptyResolutionRules();
        }
        if (closeTime <= block.timestamp) {
            revert InvalidCloseTime();
        }
        if (resolver == address(0)) {
            revert InvalidResolver();
        }

        marketId = marketCount;
        markets[marketId] = Market({
            creator: msg.sender,
            resolver: resolver,
            question: question,
            resolutionRules: resolutionRules,
            closeTime: closeTime,
            status: MarketStatus.Created,
            outcome: false
        });
        marketCount++;

        emit MarketCreated(marketId, msg.sender, resolver, question, closeTime);
    }

    function openMarket(uint256 marketId)
        external
        marketExists(marketId)
        onlyCreator(marketId)
    {
        Market storage market = markets[marketId];
        if (market.status != MarketStatus.Created) {
            revert InvalidMarketStatus(market.status);
        }

        market.status = MarketStatus.Open;
        emit MarketOpened(marketId);
    }

    function closeMarket(uint256 marketId) external marketExists(marketId) {
        Market storage market = markets[marketId];
        if (market.status != MarketStatus.Open) {
            revert InvalidMarketStatus(market.status);
        }
        if (block.timestamp < market.closeTime) {
            revert CloseTimeNotReached();
        }

        market.status = MarketStatus.Closed;
        emit MarketClosed(marketId);
    }

    function placeBet(
        uint256 marketId,
        bytes calldata encryptedSide,
        bytes calldata encryptedAmount
    ) external marketExists(marketId) returns (uint256 betId) {
        Market storage market = markets[marketId];
        if (market.status != MarketStatus.Open) {
            revert InvalidMarketStatus(market.status);
        }

        betId = betCount;
        bets[betId] = Bet({
            bettor: msg.sender,
            marketId: marketId,
            encryptedSide: encryptedSide,
            encryptedAmount: encryptedAmount,
            claimed: false
        });
        betCount++;

        emit BetPlaced(betId, marketId, msg.sender, encryptedSide, encryptedAmount);
    }

    function cancelMarket(uint256 marketId)
        external
        marketExists(marketId)
        onlyResolver(marketId)
    {
        Market storage market = markets[marketId];
        if (
            market.status != MarketStatus.Created
                && market.status != MarketStatus.Open
                && market.status != MarketStatus.Closed
        ) {
            revert InvalidMarketStatus(market.status);
        }

        market.status = MarketStatus.Canceled;
        emit MarketCanceled(marketId);
    }

    function resolveMarket(uint256 marketId, bool outcome)
        external
        marketExists(marketId)
        onlyResolver(marketId)
    {
        Market storage market = markets[marketId];
        if (market.status != MarketStatus.Closed) {
            revert InvalidMarketStatus(market.status);
        }

        market.status = MarketStatus.Resolved;
        market.outcome = outcome;
        emit MarketResolved(marketId, outcome);
    }

    function claim(uint256 betId) external betExists(betId) {
        Bet storage bet = bets[betId];
        if (msg.sender != bet.bettor) {
            revert NotBettor();
        }
        if (bet.claimed) {
            revert AlreadyClaimed();
        }
        Market storage market = markets[bet.marketId];
        if (market.status != MarketStatus.Resolved) {
            revert InvalidMarketStatus(market.status);
        }

        bet.claimed = true;
        emit BetClaimed(betId, bet.marketId, msg.sender);
    }

    function refund(uint256 betId) external betExists(betId) {
        Bet storage bet = bets[betId];
        if (msg.sender != bet.bettor) {
            revert NotBettor();
        }
        if (bet.claimed) {
            revert AlreadyClaimed();
        }
        Market storage market = markets[bet.marketId];
        if (market.status != MarketStatus.Canceled) {
            revert InvalidMarketStatus(market.status);
        }

        bet.claimed = true;
        emit BetRefunded(betId, bet.marketId, msg.sender);
    }
}
