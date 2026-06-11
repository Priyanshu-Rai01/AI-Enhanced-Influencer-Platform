# =========================================
# IMPORT LIBRARIES
# =========================================

import pandas as pd

from sklearn.neighbors import KNeighborsClassifier

from sklearn.model_selection import train_test_split

from sklearn.metrics import accuracy_score

import joblib

# =========================================
# LOAD DATASET
# =========================================

dataset = pd.read_csv(
    'ml/sample_dataset.csv'
)

# =========================================
# FEATURES & LABELS
# =========================================

X = dataset[[
    'followers',
    'engagement_rate',
    'previous_campaigns'
]]

y = dataset['label']

# =========================================
# SPLIT DATA
# =========================================

X_train, X_test, y_train, y_test = train_test_split(

    X,
    y,

    test_size=0.2,

    random_state=42
)

# =========================================
# CREATE KNN MODEL
# =========================================

model = KNeighborsClassifier(

    n_neighbors=3
)

# =========================================
# TRAIN MODEL
# =========================================

model.fit(

    X_train,
    y_train
)

# =========================================
# TEST MODEL
# =========================================

predictions = model.predict(X_test)

accuracy = accuracy_score(

    y_test,
    predictions
)

print()

print("===================================")

print("KNN MODEL TRAINED SUCCESSFULLY")

print(f"Accuracy : {accuracy * 100:.2f}%")

print("===================================")

print()

# =========================================
# SAVE MODEL
# =========================================

joblib.dump(

    model,

    'ml/knn_model.pkl'
)

print("Model Saved Successfully")