def check(plan, task):
    try:
        if not isinstance(plan, dict) or not isinstance(task, dict):
            return False
        keys = ["place", "guests", "start", "end", "lanterns", "chairs", "speakers", "volume"]
        for k in keys:
            if k not in plan:
                return False
        nums = ["guests", "start", "end", "lanterns", "chairs", "speakers", "volume"]
        for k in nums:
            v = plan.get(k)
            if isinstance(v, bool) or not isinstance(v, int) or v < 0:
                return False
        if not isinstance(plan.get("place"), str) or len(plan.get("place")) == 0:
            return False
        req = task.get("request")
        venue = task.get("venue")
        inv = task.get("inventory")
        if not isinstance(req, dict) or not isinstance(venue, dict) or not isinstance(inv, dict):
            return False
        for k in ["guests", "start", "end", "sound_required"]:
            if k not in req:
                return False
        for k in ["capacity", "open", "close", "power_limit", "volume_limit"]:
            if k not in venue:
                return False
        for k in ["lanterns", "chairs", "speakers"]:
            if k not in inv:
                return False
        req_nums = [req.get("guests"), req.get("start"), req.get("end"), venue.get("capacity"), venue.get("open"), venue.get("close"), venue.get("power_limit"), venue.get("volume_limit"), inv.get("lanterns"), inv.get("chairs"), inv.get("speakers")]
        for x in req_nums:
            if isinstance(x, bool) or not isinstance(x, int) or x < 0:
                return False
        if not isinstance(req.get("sound_required"), bool):
            return False
        if plan.get("place") != task.get("place"):
            return False
        if plan.get("guests") != req.get("guests"):
            return False
        if plan.get("start") != req.get("start"):
            return False
        if plan.get("end") != req.get("end"):
            return False
        if plan.get("guests") > venue.get("capacity"):
            return False
        if plan.get("start") < venue.get("open") or plan.get("end") > venue.get("close") or plan.get("end") <= plan.get("start"):
            return False
        need_lanterns = (plan.get("guests") + 3) // 4
        need_chairs = (plan.get("guests") + 1) // 2
        if plan.get("lanterns") < need_lanterns:
            return False
        if plan.get("chairs") < need_chairs:
            return False
        if plan.get("lanterns") > inv.get("lanterns"):
            return False
        if plan.get("chairs") > inv.get("chairs"):
            return False
        if plan.get("speakers") > inv.get("speakers"):
            return False
        if req.get("sound_required") and plan.get("speakers") < 1:
            return False
        if plan.get("speakers") > 0 and plan.get("volume") < 1:
            return False
        if plan.get("speakers") == 0 and plan.get("volume") != 0:
            return False
        if plan.get("volume") > venue.get("volume_limit"):
            return False
        power = plan.get("lanterns") * 2 + plan.get("speakers") * 30
        if power > venue.get("power_limit"):
            return False
        rules = task.get("rules")
        if rules is not None and not isinstance(rules, list):
            return False
        return True
    except Exception:
        return False