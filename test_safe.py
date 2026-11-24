import ast

# NOTE: "1 + 1" is an arithmetic expression, not a literal, so
# ast.literal_eval will raise a ValueError for this input.
result = ast.literal_eval("1 + 1")
print(result)
