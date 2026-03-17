import Text.Printf

type Amount = Double
type Rate = Double
type Years = Double
type RiskScore = Int

compoundInterest :: Amount -> Rate -> Years -> Amount
compoundInterest p r t = p * (1 + r) ** t

sipFutureValue :: Amount -> Rate -> Years -> Amount
sipFutureValue p r t = 
    let i = r / 12
        n = t * 12
    in p * (((1 + i) ** n - 1) / i) * (1 + i)

ruleOf72 :: Rate -> Years
ruleOf72 r = 72 / (r * 100)

goldRate, silverRate, sipRate, stockGrowthRate, stockLossRate :: Rate
goldRate        = 0.08
silverRate      = 0.06
sipRate         = 0.12
stockGrowthRate = 0.15
stockLossRate   = -0.10

goldRisk, silverRisk, sipRisk, stockRisk :: String
goldRiskScore, silverRiskScore, sipRiskScore, stockRiskScore :: RiskScore

goldRisk        = "Low"
goldRiskScore   = 2

silverRisk      = "Low"
silverRiskScore = 3

sipRisk         = "Medium"
sipRiskScore    = 5

stockRisk       = "High"
stockRiskScore  = 8

calcGold :: Amount -> Years -> Amount
calcGold p t = compoundInterest p goldRate t

calcSilver :: Amount -> Years -> Amount
calcSilver p t = compoundInterest p silverRate t

calcSIP :: Amount -> Years -> Amount
calcSIP p t = sipFutureValue p sipRate t

calcStockGrowth :: Amount -> Years -> Amount
calcStockGrowth p t = compoundInterest p stockGrowthRate t

calcStockLoss :: Amount -> Years -> Amount
calcStockLoss p t = compoundInterest p stockLossRate t

getBestInvestment :: [(String, Amount)] -> (String, Amount)
getBestInvestment = foldl1 (\acc x -> if snd x > snd acc then x else acc)

portfolioRecommendation :: Amount -> [(String, Amount)]
portfolioRecommendation total = 
    [ ("SIP (40%)"   , total * 0.40)
    , ("Gold (30%)"  , total * 0.30)
    , ("Stock (20%)" , total * 0.20)
    , ("Silver (10%)", total * 0.10)
    ]

main :: IO ()
main = do
    putStrLn "\n================================================="
    putStrLn "   SMART INVESTMENT PROFIT & RISK ANALYZER"
    putStrLn "================================================="
    
    putStr "Enter Initial Investment Amount: "
    initialStr <- getLine
    
    putStr "Enter Monthly SIP Investment Amount: "
    sipStr <- getLine
    
    putStr "Enter Investment Duration in Years: "
    yearsStr <- getLine

    let initial    = read initialStr :: Amount
        monthlySip = read sipStr :: Amount
        years      = read yearsStr :: Years

    let goldReturn        = calcGold initial years
        silverReturn      = calcSilver initial years
        sipReturn         = calcSIP monthlySip years
        stockGrowthReturn = calcStockGrowth initial years
        stockLossReturn   = calcStockLoss initial years

    putStrLn "\n--- 1. Investment Returns ---"
    printf "Gold Investment (8%%)           : Rs. %.2f\n" goldReturn
    printf "Silver Investment (6%%)         : Rs. %.2f\n" silverReturn
    printf "SIP Investment (12%%)          : Rs. %.2f\n" sipReturn
    printf "Stock Trading (15%% Growth)   : Rs. %.2f\n" stockGrowthReturn
    printf "Stock Trading (-10%% Loss)    : Rs. %.2f\n" stockLossReturn

    putStrLn "\n--- 2. Risk Levels & Scores ---"
    printf "Gold   | Risk: %-6s | Score: %d/10\n" goldRisk goldRiskScore
    printf "Silver | Risk: %-6s | Score: %d/10\n" silverRisk silverRiskScore
    printf "SIP    | Risk: %-6s | Score: %d/10\n" sipRisk sipRiskScore
    printf "Stock  | Risk: %-6s | Score: %d/10\n" stockRisk stockRiskScore

    putStrLn "\n--- 3. Break-even Analysis (Years to Double) ---"
    printf "Gold   : %.2f years\n" (ruleOf72 goldRate)
    printf "Silver : %.2f years\n" (ruleOf72 silverRate)
    printf "SIP    : %.2f years\n" (ruleOf72 sipRate)
    printf "Stock  : %.2f years (at 15%% growth)\n" (ruleOf72 stockGrowthRate)

    putStrLn "\n--- 4. Investment Comparison ---"
    let investments = 
            [ ("Gold", goldReturn)
            , ("Silver", silverReturn)
            , ("SIP", sipReturn)
            , ("Stock", stockGrowthReturn)
            ]
        (bestName, bestValue) = getBestInvestment investments
    printf "=> The best investment option is '%s' yielding Rs. %.2f.\n" bestName bestValue

    putStrLn "\n--- 5. Portfolio Recommendation ---"
    let totalInvested = initial + (monthlySip * 12 * years)
        recommendation = portfolioRecommendation totalInvested
    
    printf "Total amount invested over %.1f years: Rs. %.2f\n" years totalInvested
    putStrLn "Suggested balanced allocation across assets:"
    mapM_ (\(name, amt) -> printf "  - %-12s: Rs. %.2f\n" name amt) recommendation

    putStrLn "\n================================================="
    putStrLn "             END OF ANALYSIS"
    putStrLn "=================================================\n"
