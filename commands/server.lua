-----------------------------------------------------------------------------------------------------------------------------------------
-- VRP MODULE LOADER (Fallback)
-----------------------------------------------------------------------------------------------------------------------------------------
local modules = {}
function module(Resource,path)
    if not path then
        path = Resource
        Resource = "vrp"
    end

    local key = Resource..path
    if modules[key] then
        return modules[key]
    else
        local code = LoadResourceFile(Resource,path..".lua")
        if code then
            local floats = load(code,Resource.."/"..path..".lua")
            if floats then
                local resAccept,resUlts = xpcall(floats,debug.traceback)
                if resAccept then
                    modules[key] = resUlts
                    return resUlts
                end
            end
        end
    end
end

local Tunnel = module("vrp","lib/Tunnel")
local Proxy = module("vrp","lib/Proxy")
vRPC = Tunnel.getInterface("vRP")
vRP = Proxy.getInterface("vRP")

-----------------------------------------------------------------------------------------------------------------------------------------
-- HELPERS
-----------------------------------------------------------------------------------------------------------------------------------------
function parseInt(v)
	local n = tonumber(v)
	if n == nil then 
		return 0
	else
		return math.floor(n)
	end
end

function parseFormat(v)
	local value = tostring(v)
	local reverse = string.reverse(value)
	local left,center,right = string.match(reverse,"^(%d%d%d)(.*)(%.%d+)$")
	if not left then
		left,center = string.match(reverse,"^(%d%d%d)(.*)$")
	end
	if left then
		local result = left
		for i = 1, #center, 3 do
			result = result.."."..string.sub(center,i,i+2)
		end
		if right then
			return string.reverse(result)..string.reverse(right)
		end
		return string.reverse(result)
	end
	return value
end

-- Secret key for simple authentication (you should change this in production)
local bridge_token = "killua.lua"

-----------------------------------------------------------------------------------------------------------------------------------------
-- CONNECTION
-----------------------------------------------------------------------------------------------------------------------------------------
print("^2[BOT_CMDS]^7 Script carregado e pronto para receber comandos.")

SetHttpHandler(function(req, res)
    local path = req.path
    local method = req.method

    if (path == "/command" or path == "/BOT_CMDS/command") and method == "POST" then
        req.setDataHandler(function(body)
            local data = json.decode(body)
            
            if not data or data.token ~= bridge_token then
                print("^1[BOT_CMDS]^7 Falha: Token inválido ou corpo vazio")
                res.send(json.encode({ success = false, message = "Invalid token" }))
                return
            end

            local command = string.lower(data.command)
            local passport = parseInt(data.passport)
            local source = vRP.Source(passport)

            print("^2[BOT_CMDS]^7 Comando: " .. tostring(command) .. " | ID: " .. tostring(passport))

            if command == "kick" then
                if source then
                    vRP.Kick(source, data.reason or "Kickado pelo Discord")
                    res.send(json.encode({ success = true, message = "Player kicked" }))
                else
                    res.send(json.encode({ success = false, message = "Player offline" }))
                end
            elseif command == "god" then
                if source then
                    vRP.UpgradeThirst(passport, 100)
                    vRP.UpgradeHunger(passport, 100)
                    vRP.SetArmour(source, 100)
                    vRP.Revive(source, 200)
                    res.send(json.encode({ success = true, message = "God mode applied" }))
                else
                    res.send(json.encode({ success = false, message = "Player offline" }))
                end
            elseif command == "group" then
                local groupName = data.group
                local level = parseInt(data.level) or 1
                
                -- Case-insensitive group search
                local targetGroup = nil
                local allGroups = vRP.Groups()
                for name,_ in pairs(allGroups) do
                    if string.lower(name) == string.lower(groupName) then
                        targetGroup = name
                        break
                    end
                end

                if targetGroup then
                    vRP.SetPermission(passport, targetGroup, level)
                    
                    local afterData = vRP.DataGroups(targetGroup) or {}
                    if afterData[tostring(passport)] or afterData[passport] then
                        print("^2[BOT_CMDS]^7 Sucesso: Cargo setado no vRP.")
                    end
                    res.send(json.encode({ success = true, message = "Group updated" }))
                else
                    print("^1[BOT_CMDS]^7 Erro: Grupo não encontrado: " .. tostring(groupName))
                    res.send(json.encode({ success = false, message = "Group not found" }))
                end
            elseif command == "addcar" then
                local vehicle = data.vehicle
                local plate = vRP.GeneratePlate()
                
                vRP.Query("vehicles/addVehicles",{ Passport = passport, vehicle = vehicle, plate = plate, work = "false" })
                
                if source then
                    TriggerClientEvent("Notify",source,"verde","Você recebeu o veículo <b>"..vehicle.."</b> na sua garagem.",5000)
                end
                
                res.send(json.encode({ success = true, message = "Vehicle added", plate = plate }))

            elseif command == "remcar" then
                local vehicle = data.vehicle
                
                vRP.Query("vehicles/removeVehicles",{ Passport = passport, vehicle = vehicle })
                
                if source then
                    TriggerClientEvent("Notify",source,"negativo","O veículo <b>"..vehicle.."</b> foi removido da sua garagem.",5000)
                end
                
                res.send(json.encode({ success = true, message = "Vehicle removed" }))

            elseif command == "wl" then
                vRP.Query("accounts/updateWhitelist",{ id = passport, whitelist = 1 })
                res.send(json.encode({ success = true, message = "Whitelist added" }))

            elseif command == "unwl" then
                vRP.Query("accounts/updateWhitelist",{ id = passport, whitelist = 0 })
                res.send(json.encode({ success = true, message = "Whitelist removed" }))

            elseif command == "anuncio" then
                local message = data.message
                if message then
                    TriggerClientEvent("Notify",-1,"amarelo","<b>Anúncio da Direção:</b><br>"..message,15000)
                    res.send(json.encode({ success = true, message = "Announcement sent" }))
                else
                    res.send(json.encode({ success = false, message = "Empty message" }))
                end

            elseif command == "item" then
                local item = data.item
                local amount = parseInt(data.amount) or 1
                if item and amount > 0 then
                    vRP.GenerateItem(passport,item,amount,true)
                    res.send(json.encode({ success = true, message = "Item given" }))
                else
                    res.send(json.encode({ success = false, message = "Invalid parameters" }))
                end

            else
                print("^1[BOT_CMDS]^7 Erro: Comando desconhecido recebido: " .. tostring(command))
                res.send(json.encode({ success = false, message = "Unknown command" }))
            end
        end)
    else
        res.send(json.encode({ success = false, message = "Not found" }))
    end
end)
