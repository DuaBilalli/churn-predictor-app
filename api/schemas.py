from typing import Literal
from pydantic import BaseModel, ConfigDict, Field


class Customer(BaseModel):
    model_config = ConfigDict(populate_by_name=True)

    CreditScore: int = Field(ge=300, le=900)
    Geography: Literal["France", "Spain", "Germany"]
    Gender: Literal["Male", "Female"]
    Age: int = Field(ge=18, le=100)
    Tenure: int = Field(ge=0, le=10)
    Balance: float = Field(ge=0)
    NumOfProducts: int = Field(ge=1, le=4)
    HasCrCard: Literal[0, 1]
    IsActiveMember: Literal[0, 1]
    EstimatedSalary: float = Field(ge=0)
    SatisfactionScore: int = Field(alias="Satisfaction Score", ge=1, le=5)
    CardType: Literal["DIAMOND", "GOLD", "SILVER", "PLATINUM"] = Field(alias="Card Type")
    PointEarned: int = Field(alias="Point Earned", ge=0)