import numpy as np
import pandas as pd
import shap

class Explainer:
    def __init__(self, pipeline):
        self.preprocessor = pipeline.named_steps["preprocessor"]
        self.explainer = shap.TreeExplainer(pipeline.named_steps["model"])
        self.names = self.preprocessor.get_feature_names_out()

    def _original_column(self, name: str, columns) -> str:
        clean = name.split('__',1)[1]
        if clean in columns:
            return clean
        return next(c for c in columns if clean.startswith(c+"_"))

    def top_factors(self, X: pd.DataFrame, n: int = 3):
        values = self.explainer.shap_values(self.preprocessor.transform(X))
        if isinstance(values, list):
            values = values[1]
        elif values.ndim == 3:
            values = values[:, :, 1]
        row = values[0]

        impact = {}
        for name, v in zip(self.names, row):
            col = self._original_column(name, X.columns)
            impact[col] = impact.get(col, 0.0) + float(v)

        top = sorted(impact.items(), key=lambda kv: abs(kv[1]), reverse=True)[:n]
        result = []
        for col, v in top:
            value = X.iloc[0][col]
            if isinstance(value, np.generic):
                value = value.item() # type: ignore
            result.append({
                "feature": col,
                "value": value,
                "impact": round(v, 4),
                "effect": "increases" if v > 0 else "decreases",
            })
        return result
