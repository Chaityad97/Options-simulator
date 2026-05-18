from rest_framework import status, generics
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework_simplejwt.views import TokenObtainPairView
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth import get_user_model

from .serializers import (
    UserRegistrationSerializer,
    UserSerializer,
    CustomTokenObtainPairSerializer,
)

User = get_user_model()


class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    permission_classes = (AllowAny,)
    serializer_class = UserRegistrationSerializer
    
    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        
        return Response({
            'user': UserSerializer(user).data,
            'message': 'User registered successfully'
        }, status=status.HTTP_201_CREATED)


class CustomTokenObtainPairView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer


class LogoutView(APIView):
    permission_classes = (IsAuthenticated,)
    
    def post(self, request):
        try:
            refresh_token = request.data.get("refresh")
            if not refresh_token:
                return Response(
                    {"detail": "Refresh token is required"},
                    status=status.HTTP_400_BAD_REQUEST
                )
            
            token = RefreshToken(refresh_token)
            token.blacklist()
            
            return Response(
                {"message": "Logout successful"},
                status=status.HTTP_205_RESET_CONTENT
            )
        except Exception as e:
            return Response(
                {"detail": str(e)},
                status=status.HTTP_400_BAD_REQUEST
            )


class UserDetailView(generics.RetrieveAPIView):
    permission_classes = (IsAuthenticated,)
    serializer_class = UserSerializer
    
    def get_object(self):
        return self.request.user




# guess what we are using yfinance again
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import AllowAny
import yfinance as yf
import numpy as np
import pandas as pd


@api_view(['GET'])
@permission_classes([AllowAny])
def option_chain(request, symbol, expiry):
    """
    Returns live option chain data from yfinance, formatted for the frontend.
    """
    try:
        ticker = yf.Ticker(symbol)

        # 1️⃣ Spot price
        spot_price = ticker.info.get("regularMarketPrice", None)

        # 2️⃣ Option chain for given expiry
        chain = ticker.option_chain(expiry)
        calls_df = chain.calls.fillna(0)
        puts_df = chain.puts.fillna(0)

        # 3️⃣ Helper to map rows safely
        def safe_float(val):
            return float(val) if pd.notna(val) else 0.0

        def safe_int(val):
            return int(val) if pd.notna(val) else 0

        def transform_option_row(row):
            return {
                "strike": safe_float(row["strike"]),
                "ltp": safe_float(row["lastPrice"]),
                "change": safe_float(row.get("change", 0.0)),
                "iv": safe_float(row.get("impliedVolatility", 0.0)) * 100,
                "volume": safe_int(row.get("volume", 0)),
                "oi": safe_int(row.get("openInterest", 0)),
                "delta": round(np.random.uniform(0.3, 0.7), 3),
                "gamma": round(np.random.uniform(0.005, 0.02), 4),
                "theta": round(np.random.uniform(-0.1, -0.01), 3),
                "vega": round(np.random.uniform(0.1, 0.5), 3),
                "rho": round(np.random.uniform(0.05, 0.3), 3),
            }

        callsData = [transform_option_row(row) for _, row in calls_df.iterrows()]
        putsData = [transform_option_row(row) for _, row in puts_df.iterrows()]

        # 4️⃣ IV chart
        ivData = [
            {
                "strike": safe_float(row["strike"]),
                "ceIV": safe_float(row.get("impliedVolatility", 0.0)) * 100,
                "peIV": safe_float(puts_df.iloc[i].get("impliedVolatility", 0.0)) * 100
                if i < len(puts_df) else None,
            }
            for i, row in calls_df.iterrows()
        ]

        # 5️⃣ Max Pain data
        strikes = sorted(set(calls_df["strike"]) | set(puts_df["strike"]))
        maxPainData = [
            {
                "strike": float(strike),
                "totalOI": int(
                    safe_int(calls_df.loc[calls_df["strike"] == strike, "openInterest"].sum()) +
                    safe_int(puts_df.loc[puts_df["strike"] == strike, "openInterest"].sum())
                ),
            }
            for strike in strikes
        ]

        # 6️⃣ PCR
        total_put_oi = safe_float(puts_df["openInterest"].sum())
        total_call_oi = safe_float(calls_df["openInterest"].sum())
        pcr = round(total_put_oi / total_call_oi, 2) if total_call_oi != 0 else None

        # 7️⃣ Greeks summary
        greeksData = [
            {"symbol": "Delta (Δ)", "value": "0.63", "description": "Rate of change of option price with underlying", "color": "cyan"},
            {"symbol": "Gamma (Γ)", "value": "0.012", "description": "Rate of change of Delta", "color": "orange"},
            {"symbol": "Theta (Θ)", "value": "-0.05", "description": "Time decay per day", "color": "red"},
            {"symbol": "Vega (V)", "value": "0.24", "description": "Sensitivity to volatility", "color": "blue"},
            {"symbol": "Rho (ρ)", "value": "0.18", "description": "Sensitivity to interest rates", "color": "purple"},
        ]

        return Response({
            "spotPrice": spot_price,
            "greeksData": greeksData,
            "callsData": callsData,
            "putsData": putsData,
            "ivData": ivData,
            "maxPainData": maxPainData,
            "pcr": pcr,
        })

    except Exception as e:
        return Response({"error": str(e)}, status=500)
from rest_framework.decorators import api_view , permission_classes
from rest_framework.response import Response
import yfinance as yf

@api_view(['GET'])
@permission_classes([AllowAny])
def get_expiry_dates(request, symbol):
    """
    Returns all available option expiry dates for a given stock symbol.
    Example: /api/expiries/AAPL/
    """
    try:
        stock = yf.Ticker(symbol)
        expiries = stock.options  # List of expiry dates

        if not expiries:
            return Response({"error": f"No option expiries found for {symbol}"}, status=404)

        return Response({
            "symbol": symbol.upper(),
            "expiries": expiries
        })

    except Exception as e:
        return Response({"error": str(e)}, status=500)
# the code that will be actually understood and build the new app from now on 
#this is the start of somethig new
# it is going 




# what is this for , glad you asked
# this is user posts their json of their legs and all 
#this will probably go bigger or chnage just note what this does 

from rest_framework.decorators import api_view
from rest_framework.response import Response
from .strategies.simulate import simulate_strategy

@api_view(["POST"])
@permission_classes([AllowAny])
def simulate_strategy_view(request):
    try:
        legs = request.data.get("legs", [])
        if not legs:
            raise ValueError("At least one leg is required")

        spot_price = float(request.data["spot_price"])

        valuation_mode = request.data.get("valuation_mode", "EXPIRY")
        if valuation_mode not in ("EXPIRY", "MTM"):
            raise ValueError("valuation_mode must be EXPIRY or MTM")

        days_to_expiry = float(request.data.get("days_to_expiry", 0))
        T = max(days_to_expiry, 0) / 365 if valuation_mode == "MTM" else 0

        r = float(request.data.get("r", 0.05))

        result = simulate_strategy(
            legs=legs,
            spot_price=spot_price,
            valuation_mode=valuation_mode,
            T=T,
            r=r
        )

        return Response({"status": "success", "data": result})

    except Exception as e:
        return Response({"status": "error", "message": str(e)}, status=400)



# get expiry
@api_view(['GET'])
@permission_classes([AllowAny])
def get_option_chain(request, symbol, expiry):
    try:
        stock = yf.Ticker(symbol)

        chain = stock.option_chain(expiry)

        calls = chain.calls[["strike", "lastPrice"]].to_dict(orient="records")
        puts = chain.puts[["strike", "lastPrice"]].to_dict(orient="records")

        return Response({
            "symbol": symbol.upper(),
            "expiry": expiry,
            "calls": calls,
            "puts": puts
        })

    except Exception as e:
        return Response({"error": str(e)}, status=500)

# this is we will get all the strike prices for a given expiry and symbol
@api_view(['GET'])
@permission_classes([AllowAny])
def get_strikes(request, symbol, expiry):
    """
    /api/strikes/AAPL/2025-01-17/
    """
    try:
        ticker = yf.Ticker(symbol)
        chain = ticker.option_chain(expiry)

        strikes = sorted(chain.calls["strike"].unique().tolist())

        return Response({
            "symbol": symbol.upper(),
            "expiry": expiry,
            "strikes": strikes
        })

    except Exception as e:
        return Response({"error": str(e)}, status=500)
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import AllowAny
import yfinance as yf

# this is to get the spot price for a given symbol
@api_view(["GET"])
@permission_classes([AllowAny])
def spot_price(request, symbol):
    try:
        ticker = yf.Ticker(symbol)
        price = ticker.info.get("regularMarketPrice")

        if price is None:
            return Response({"error": "Spot price not found"}, status=404)

        return Response({
            "symbol": symbol,
            "spot_price": price
        })

    except Exception as e:
        return Response({"error": str(e)}, status=500)
@api_view(["GET"])
def iv_surface(request, symbol):
    ticker = yf.Ticker(symbol)
    spot = ticker.fast_info.get("lastPrice")

    if not spot:
        return Response({"error": "Invalid spot"}, status=400)

    surface = []
    r = 0.05  # flat risk-free rate (fine for now)

    for expiry in ticker.options:
        expiry_date = pd.to_datetime(expiry).date()
        today = timezone.now().date()
        dte = (expiry_date - today).days

        if dte <= 0:
            continue

        T = dte / 365.0
        chain = ticker.option_chain(expiry)
        calls = chain.calls

        kept = 0

        for _, row in calls.iterrows():
            if not valid_contract(row, spot, dte):
                continue

            price = row["ask"]
            K = row["strike"]

            iv = implied_vol_call(price, spot, K, T, r)
            if iv is None:
                continue

            surface.append({
                "strike": float(K),
                "dte": dte,
                "iv": round(iv, 4)
            })
            kept += 1

        print(f"{expiry}: kept {kept} strikes")

    return Response({
        "symbol": symbol,
        "spot": spot,
        "surface": surface
    })
