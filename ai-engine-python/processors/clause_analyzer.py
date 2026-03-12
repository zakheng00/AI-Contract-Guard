"""
Clause Analyzer
Analyzes contract clauses for risks and compliance issues
"""

from typing import List, Dict, Any


def analyze_clauses(clauses: List[Dict[str, str]], doc_data: Dict[str, Any]) -> List[Dict[str, Any]]:
    """
    Analyze extracted clauses for risks and issues
    
    Args:
        clauses: List of extracted clauses
        doc_data: Document metadata and content
        
    Returns:
        List of risk findings with recommendations
    """
    risks = []

    # Define analysis rules
    clause_rules = {
        "Payment Terms": check_payment_terms,
        "Confidentiality": check_confidentiality,
        "Termination": check_termination,
        "Intellectual Property": check_intellectual_property,
        "Warranty": check_warranty,
        "Liability": check_liability,
        "Governing Law": check_governing_law,
        "Penalties": check_penalty_clause,
    }

    # Analyze each clause
    for clause in clauses:
        clause_name = clause["name"]
        content = clause["content"]

        # Find matching rule
        analyzer = clause_rules.get(clause_name)
        if analyzer:
            result = analyzer(content, clause_name)
            if result:
                risks.append(result)

    # Check for missing standard clauses
    found_clauses = {c["name"] for c in clauses}
    required_clauses = {
        "Payment Terms",
        "Confidentiality",
        "Termination",
        "Intellectual Property",
    }
    missing = required_clauses - found_clauses

    for missing_clause in missing:
        risks.append({
            "clause_name": missing_clause,
            "status": "Risk",
            "reason": f"Missing standard clause: {missing_clause}",
            "suggestion": f"Add a {missing_clause} clause to the contract",
            "location": None,
        })

    return risks if risks else get_default_analysis()


# ==================== Clause Analyzers ====================

def check_payment_terms(content: str, clause_name: str) -> Dict[str, Any]:
    """Check payment terms clause"""
    if not content:
        return {
            "clause_name": clause_name,
            "status": "Warning",
            "reason": "Vague or missing payment terms",
            "suggestion": "Specify payment amount, currency, due date, and payment method",
            "location": None,
        }

    # Check for key indicators
    has_amount = any(word in content.lower() for word in ["$", "€", "amount", "price"])
    has_date = any(word in content.lower() for word in ["day", "date", "upon", "receipt"])

    if has_amount and has_date:
        return {
            "clause_name": clause_name,
            "status": "Pass",
            "reason": "Payment terms are clearly defined with amount and timing",
            "suggestion": None,
            "location": None,
        }

    return {
        "clause_name": clause_name,
        "status": "Warning",
        "reason": "Payment terms may be incomplete",
        "suggestion": "Ensure payment amount and due date are explicitly stated",
        "location": None,
    }


def check_confidentiality(content: str, clause_name: str) -> Dict[str, Any]:
    """Check confidentiality clause"""
    if not content or "confidential" not in content.lower():
        return {
            "clause_name": clause_name,
            "status": "Risk",
            "reason": "Missing or weak confidentiality clause",
            "suggestion": "Add comprehensive confidentiality clause with 3-5 year duration",
            "location": None,
        }

    # Check for duration
    has_duration = any(
        word in content.lower() for word in ["year", "years", "period", "duration"]
    )

    if has_duration:
        return {
            "clause_name": clause_name,
            "status": "Pass",
            "reason": "Confidentiality clause is present with defined duration",
            "suggestion": None,
            "location": None,
        }

    return {
        "clause_name": clause_name,
        "status": "Warning",
        "reason": "Confidentiality clause present but duration not specified",
        "suggestion": "Define confidentiality duration (typically 3-5 years)",
        "location": None,
    }


def check_termination(content: str, clause_name: str) -> Dict[str, Any]:
    """Check termination clause"""
    if not content:
        return {
            "clause_name": "Termination",
            "status": "Risk",
            "reason": "Missing termination clause",
            "suggestion": "Add clear termination conditions and notice period",
            "location": None,
        }

    has_notice = any(
        word in content.lower() for word in ["notice", "day", "warning", "advance"]
    )

    if has_notice:
        return {
            "clause_name": clause_name,
            "status": "Pass",
            "reason": "Termination clause with clear notice period defined",
            "suggestion": None,
            "location": None,
        }

    return {
        "clause_name": clause_name,
        "status": "Warning",
        "reason": "Termination clause present but notice period unclear",
        "suggestion": "Specify termination notice period (30-90 days recommended)",
        "location": None,
    }


def check_intellectual_property(content: str, clause_name: str) -> Dict[str, Any]:
    """Check intellectual property clause"""
    if not content or "intellectual" not in content.lower():
        return {
            "clause_name": clause_name,
            "status": "Warning",
            "reason": "Missing intellectual property clause",
            "suggestion": "Add IP clause specifying ownership of creations and derivative works",
            "location": None,
        }

    has_ownership = "own" in content.lower() or "retain" in content.lower()

    if has_ownership:
        return {
            "clause_name": clause_name,
            "status": "Pass",
            "reason": "IP ownership is clearly defined",
            "suggestion": None,
            "location": None,
        }

    return {
        "clause_name": clause_name,
        "status": "Warning",
        "reason": "IP clause present but ownership not clearly stated",
        "suggestion": "Clarify IP ownership for original and derivative works",
        "location": None,
    }


def check_warranty(content: str, clause_name: str) -> Dict[str, Any]:
    """Check warranty clause"""
    if not content:
        return {
            "clause_name": clause_name,
            "status": "Warning",
            "reason": "Warranty clause is missing or incomplete",
            "suggestion": "Add warranty disclaimers or guarantees as appropriate",
            "location": None,
        }

    return {
        "clause_name": clause_name,
        "status": "Pass",
        "reason": "Warranty terms are defined",
        "suggestion": None,
        "location": None,
    }


def check_liability(content: str, clause_name: str) -> Dict[str, Any]:
    """Check liability limitation clause"""
    if not content or "liability" not in content.lower():
        return {
            "clause_name": clause_name,
            "status": "Warning",
            "reason": "Liability limitation clause is missing",
            "suggestion": "Add liability caps and exclusions for specific types of damages",
            "location": None,
        }

    has_cap = "cap" in content.lower() or "limit" in content.lower()

    if has_cap:
        return {
            "clause_name": clause_name,
            "status": "Pass",
            "reason": "Liability is capped with clear limits",
            "suggestion": None,
            "location": None,
        }

    return {
        "clause_name": clause_name,
        "status": "Warning",
        "reason": "Liability clause present but caps not specified",
        "suggestion": "Define maximum liability cap (percentage or amount)",
        "location": None,
    }


def check_governing_law(content: str, clause_name: str) -> Dict[str, Any]:
    """Check governing law and jurisdiction"""
    if not content or "law" not in content.lower():
        return {
            "clause_name": clause_name,
            "status": "Risk",
            "reason": "No governing law or jurisdiction specified",
            "suggestion": "Add governing law and dispute resolution jurisdiction",
            "location": None,
        }

    return {
        "clause_name": clause_name,
        "status": "Pass",
        "reason": "Governing law and jurisdiction are specified",
        "suggestion": None,
        "location": None,
    }


def check_penalty_clause(content: str, clause_name: str) -> Dict[str, Any]:
    """Check penalty/liquidated damages clause"""
    if not content or "penalt" not in content.lower():
        return {
            "clause_name": "Penalty Clause",
            "status": "Warning",
            "reason": "Penalty or liquidated damages clause is missing",
            "suggestion": "Add penalty clause with penalties of 15-25% of contract value",
            "location": None,
        }

    # Try to extract percentage
    import re
    percentages = re.findall(r"(\d+)%", content)

    if percentages:
        max_penalty = max(int(p) for p in percentages)
        if max_penalty >= 20:
            return {
                "clause_name": "Penalty Clause",
                "status": "Pass",
                "reason": f"Penalty clause defined at {max_penalty}%",
                "suggestion": None,
                "location": None,
            }
        else:
            return {
                "clause_name": "Penalty Clause",
                "status": "Warning",
                "reason": f"Penalty {max_penalty}% is below standard minimum of 20%",
                "suggestion": "Increase penalty to at least 20% of contract value",
                "location": None,
            }

    return {
        "clause_name": "Penalty Clause",
        "status": "Warning",
        "reason": "Penalty clause present but percentage not clearly stated",
        "suggestion": "Specify penalty as percentage of contract value (20% recommended)",
        "location": None,
    }


def get_default_analysis() -> List[Dict[str, Any]]:
    """Return default analysis when no clauses found"""
    return [
        {
            "clause_name": "Contract Structure",
            "status": "Warning",
            "reason": "Could not extract clear clause structure from document",
            "suggestion": "Ensure contract uses clear section headers for each clause",
            "location": None,
        }
    ]
