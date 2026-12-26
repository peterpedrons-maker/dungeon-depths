// \0rolldown/runtime.js
var __defProp = Object.defineProperty;
var __commonJSMin = (cb, mod) => () => (mod || (cb((mod = { exports: {} }).exports, mod, mod.exports), cb = null), mod.exports);
var __exportAll = (all, no_symbols) => {
	let target = {};
	for (var name in all) __defProp(target, name, {
		get: all[name],
		enumerable: true
	});
	if (!no_symbols) __defProp(target, Symbol.toStringTag, { value: "Module" });
	return target;
};
// node_modules/react/cjs/react.production.js
/**
* @license React
* react.production.js
*
* Copyright (c) Meta Platforms, Inc. and affiliates.
*
* This source code is licensed under the MIT license found in the
* LICENSE file in the root directory of this source tree.
*/
var require_react_production = /* @__PURE__ */ __commonJSMin(((exports) => {
	var REACT_ELEMENT_TYPE = Symbol.for("react.transitional.element");
	var REACT_PORTAL_TYPE = Symbol.for("react.portal");
	var REACT_FRAGMENT_TYPE = Symbol.for("react.fragment");
	var REACT_STRICT_MODE_TYPE = Symbol.for("react.strict_mode");
	var REACT_PROFILER_TYPE = Symbol.for("react.profiler");
	var REACT_CONSUMER_TYPE = Symbol.for("react.consumer");
	var REACT_CONTEXT_TYPE = Symbol.for("react.context");
	var REACT_FORWARD_REF_TYPE = Symbol.for("react.forward_ref");
	var REACT_SUSPENSE_TYPE = Symbol.for("react.suspense");
	var REACT_MEMO_TYPE = Symbol.for("react.memo");
	var REACT_LAZY_TYPE = Symbol.for("react.lazy");
	var REACT_ACTIVITY_TYPE = Symbol.for("react.activity");
	var REACT_VIEW_TRANSITION_TYPE = Symbol.for("react.view_transition");
	var MAYBE_ITERATOR_SYMBOL = Symbol.iterator;
	function getIteratorFn(maybeIterable) {
		if (null === maybeIterable || "object" !== typeof maybeIterable) return null;
		maybeIterable = MAYBE_ITERATOR_SYMBOL && maybeIterable[MAYBE_ITERATOR_SYMBOL] || maybeIterable["@@iterator"];
		return "function" === typeof maybeIterable ? maybeIterable : null;
	}
	var ReactNoopUpdateQueue = {
		isMounted: function() {
			return !1;
		},
		enqueueForceUpdate: function() {},
		enqueueReplaceState: function() {},
		enqueueSetState: function() {}
	};
	var assign = Object.assign;
	var emptyObject = {};
	function Component(props, context, updater) {
		this.props = props;
		this.context = context;
		this.refs = emptyObject;
		this.updater = updater || ReactNoopUpdateQueue;
	}
	Component.prototype.isReactComponent = {};
	Component.prototype.setState = function(partialState, callback) {
		if ("object" !== typeof partialState && "function" !== typeof partialState && null != partialState) throw Error("takes an object of state variables to update or a function which returns an object of state variables.");
		this.updater.enqueueSetState(this, partialState, callback, "setState");
	};
	Component.prototype.forceUpdate = function(callback) {
		this.updater.enqueueForceUpdate(this, callback, "forceUpdate");
	};
	function ComponentDummy() {}
	ComponentDummy.prototype = Component.prototype;
	function PureComponent(props, context, updater) {
		this.props = props;
		this.context = context;
		this.refs = emptyObject;
		this.updater = updater || ReactNoopUpdateQueue;
	}
	var pureComponentPrototype = PureComponent.prototype = new ComponentDummy();
	pureComponentPrototype.constructor = PureComponent;
	assign(pureComponentPrototype, Component.prototype);
	pureComponentPrototype.isPureReactComponent = !0;
	var isArrayImpl = Array.isArray;
	function noop() {}
	var ReactSharedInternals = {
		H: null,
		A: null,
		T: null,
		S: null
	};
	var hasOwnProperty = Object.prototype.hasOwnProperty;
	function ReactElement(type, key, props) {
		var refProp = props.ref;
		return {
			$$typeof: REACT_ELEMENT_TYPE,
			type,
			key,
			ref: void 0 !== refProp ? refProp : null,
			props
		};
	}
	function cloneAndReplaceKey(oldElement, newKey) {
		return ReactElement(oldElement.type, newKey, oldElement.props);
	}
	function isValidElement(object) {
		return "object" === typeof object && null !== object && object.$$typeof === REACT_ELEMENT_TYPE;
	}
	function escape(key) {
		var escaperLookup = {
			"=": "=0",
			":": "=2"
		};
		return "$" + key.replace(/[=:]/g, function(match) {
			return escaperLookup[match];
		});
	}
	var userProvidedKeyEscapeRegex = /\/+/g;
	function getElementKey(element, index) {
		return "object" === typeof element && null !== element && null != element.key ? escape("" + element.key) : index.toString(36);
	}
	function resolveThenable(thenable) {
		switch (thenable.status) {
			case "fulfilled": return thenable.value;
			case "rejected": throw thenable.reason;
			default: switch ("string" === typeof thenable.status ? thenable.then(noop, noop) : (thenable.status = "pending", thenable.then(function(fulfilledValue) {
				"pending" === thenable.status && (thenable.status = "fulfilled", thenable.value = fulfilledValue);
			}, function(error) {
				"pending" === thenable.status && (thenable.status = "rejected", thenable.reason = error);
			})), thenable.status) {
				case "fulfilled": return thenable.value;
				case "rejected": throw thenable.reason;
			}
		}
		throw thenable;
	}
	function mapIntoArray(children, array, escapedPrefix, nameSoFar, callback) {
		var type = typeof children;
		if ("undefined" === type || "boolean" === type) children = null;
		var invokeCallback = !1;
		if (null === children) invokeCallback = !0;
		else switch (type) {
			case "bigint":
			case "string":
			case "number":
				invokeCallback = !0;
				break;
			case "object": switch (children.$$typeof) {
				case REACT_ELEMENT_TYPE:
				case REACT_PORTAL_TYPE:
					invokeCallback = !0;
					break;
				case REACT_LAZY_TYPE: return invokeCallback = children._init, mapIntoArray(invokeCallback(children._payload), array, escapedPrefix, nameSoFar, callback);
			}
		}
		if (invokeCallback) return callback = callback(children), invokeCallback = "" === nameSoFar ? "." + getElementKey(children, 0) : nameSoFar, isArrayImpl(callback) ? (escapedPrefix = "", null != invokeCallback && (escapedPrefix = invokeCallback.replace(userProvidedKeyEscapeRegex, "$&/") + "/"), mapIntoArray(callback, array, escapedPrefix, "", function(c) {
			return c;
		})) : null != callback && (isValidElement(callback) && (callback = cloneAndReplaceKey(callback, escapedPrefix + (null == callback.key || children && children.key === callback.key ? "" : ("" + callback.key).replace(userProvidedKeyEscapeRegex, "$&/") + "/") + invokeCallback)), array.push(callback)), 1;
		invokeCallback = 0;
		var nextNamePrefix = "" === nameSoFar ? "." : nameSoFar + ":";
		if (isArrayImpl(children)) for (var i = 0; i < children.length; i++) nameSoFar = children[i], type = nextNamePrefix + getElementKey(nameSoFar, i), invokeCallback += mapIntoArray(nameSoFar, array, escapedPrefix, type, callback);
		else if (i = getIteratorFn(children), "function" === typeof i) for (children = i.call(children), i = 0; !(nameSoFar = children.next()).done;) nameSoFar = nameSoFar.value, type = nextNamePrefix + getElementKey(nameSoFar, i++), invokeCallback += mapIntoArray(nameSoFar, array, escapedPrefix, type, callback);
		else if ("object" === type) {
			if ("function" === typeof children.then) return mapIntoArray(resolveThenable(children), array, escapedPrefix, nameSoFar, callback);
			array = String(children);
			throw Error("Objects are not valid as a React child (found: " + ("[object Object]" === array ? "object with keys {" + Object.keys(children).join(", ") + "}" : array) + "). If you meant to render a collection of children, use an array instead.");
		}
		return invokeCallback;
	}
	function mapChildren(children, func, context) {
		if (null == children) return children;
		var result = [], count = 0;
		mapIntoArray(children, result, "", "", function(child) {
			return func.call(context, child, count++);
		});
		return result;
	}
	function lazyInitializer(payload) {
		if (-1 === payload._status) {
			var ctor = payload._result, thenable = ctor();
			thenable.then(function(moduleObject) {
				if (0 === payload._status || -1 === payload._status) payload._status = 1, payload._result = moduleObject, void 0 === thenable.status && (thenable.status = "fulfilled", thenable.value = moduleObject);
			}, function(error) {
				if (0 === payload._status || -1 === payload._status) payload._status = 2, payload._result = error, void 0 === thenable.status && (thenable.status = "rejected", thenable.reason = error);
			});
			-1 === payload._status && (payload._status = 0, payload._result = thenable);
		}
		if (1 === payload._status) return payload._result.default;
		throw payload._result;
	}
	var reportGlobalError = "function" === typeof reportError ? reportError : function(error) {
		if ("object" === typeof window && "function" === typeof window.ErrorEvent) {
			var event = new window.ErrorEvent("error", {
				bubbles: !0,
				cancelable: !0,
				message: "object" === typeof error && null !== error && "string" === typeof error.message ? String(error.message) : String(error),
				error
			});
			if (!window.dispatchEvent(event)) return;
		} else if ("object" === typeof process && "function" === typeof process.emit) {
			process.emit("uncaughtException", error);
			return;
		}
		console.error(error);
	};
	function startTransition(scope) {
		var prevTransition = ReactSharedInternals.T, currentTransition = {};
		currentTransition.types = null !== prevTransition ? prevTransition.types : null;
		ReactSharedInternals.T = currentTransition;
		try {
			var returnValue = scope(), onStartTransitionFinish = ReactSharedInternals.S;
			null !== onStartTransitionFinish && onStartTransitionFinish(currentTransition, returnValue);
			"object" === typeof returnValue && null !== returnValue && "function" === typeof returnValue.then && returnValue.then(noop, reportGlobalError);
		} catch (error) {
			reportGlobalError(error);
		} finally {
			null !== prevTransition && null !== currentTransition.types && (prevTransition.types = currentTransition.types), ReactSharedInternals.T = prevTransition;
		}
	}
	function addTransitionType(type) {
		var transition = ReactSharedInternals.T;
		if (null !== transition) {
			var transitionTypes = transition.types;
			null === transitionTypes ? transition.types = [type] : -1 === transitionTypes.indexOf(type) && transitionTypes.push(type);
		} else startTransition(addTransitionType.bind(null, type));
	}
	var Children = {
		map: mapChildren,
		forEach: function(children, forEachFunc, forEachContext) {
			mapChildren(children, function() {
				forEachFunc.apply(this, arguments);
			}, forEachContext);
		},
		count: function(children) {
			var n = 0;
			mapChildren(children, function() {
				n++;
			});
			return n;
		},
		toArray: function(children) {
			return mapChildren(children, function(child) {
				return child;
			}) || [];
		},
		only: function(children) {
			if (!isValidElement(children)) throw Error("React.Children.only expected to receive a single React element child.");
			return children;
		}
	};
	exports.Activity = REACT_ACTIVITY_TYPE;
	exports.Children = Children;
	exports.Component = Component;
	exports.Fragment = REACT_FRAGMENT_TYPE;
	exports.Profiler = REACT_PROFILER_TYPE;
	exports.PureComponent = PureComponent;
	exports.StrictMode = REACT_STRICT_MODE_TYPE;
	exports.Suspense = REACT_SUSPENSE_TYPE;
	exports.ViewTransition = REACT_VIEW_TRANSITION_TYPE;
	exports.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = ReactSharedInternals;
	exports.__COMPILER_RUNTIME = {
		__proto__: null,
		c: function(size) {
			return ReactSharedInternals.H.useMemoCache(size);
		}
	};
	exports.addTransitionType = addTransitionType;
	exports.cache = function(fn) {
		return function() {
			return fn.apply(null, arguments);
		};
	};
	exports.cacheSignal = function() {
		return null;
	};
	exports.cloneElement = function(element, config, children) {
		if (null === element || void 0 === element) throw Error("The argument must be a React element, but you passed " + element + ".");
		var props = assign({}, element.props), key = element.key;
		if (null != config) for (propName in void 0 !== config.key && (key = "" + config.key), config) !hasOwnProperty.call(config, propName) || "key" === propName || "__self" === propName || "__source" === propName || "ref" === propName && void 0 === config.ref || (props[propName] = config[propName]);
		var propName = arguments.length - 2;
		if (1 === propName) props.children = children;
		else if (1 < propName) {
			for (var childArray = Array(propName), i = 0; i < propName; i++) childArray[i] = arguments[i + 2];
			props.children = childArray;
		}
		return ReactElement(element.type, key, props);
	};
	exports.createContext = function(defaultValue) {
		defaultValue = {
			$$typeof: REACT_CONTEXT_TYPE,
			_currentValue: defaultValue,
			_currentValue2: defaultValue,
			_threadCount: 0,
			Provider: null,
			Consumer: null
		};
		defaultValue.Provider = defaultValue;
		defaultValue.Consumer = {
			$$typeof: REACT_CONSUMER_TYPE,
			_context: defaultValue
		};
		return defaultValue;
	};
	exports.createElement = function(type, config, children) {
		var propName, props = {}, key = null;
		if (null != config) for (propName in void 0 !== config.key && (key = "" + config.key), config) hasOwnProperty.call(config, propName) && "key" !== propName && "__self" !== propName && "__source" !== propName && (props[propName] = config[propName]);
		var childrenLength = arguments.length - 2;
		if (1 === childrenLength) props.children = children;
		else if (1 < childrenLength) {
			for (var childArray = Array(childrenLength), i = 0; i < childrenLength; i++) childArray[i] = arguments[i + 2];
			props.children = childArray;
		}
		if (type && type.defaultProps) for (propName in childrenLength = type.defaultProps, childrenLength) void 0 === props[propName] && (props[propName] = childrenLength[propName]);
		return ReactElement(type, key, props);
	};
	exports.createRef = function() {
		return { current: null };
	};
	exports.forwardRef = function(render) {
		return {
			$$typeof: REACT_FORWARD_REF_TYPE,
			render
		};
	};
	exports.isValidElement = isValidElement;
	exports.lazy = function(ctor) {
		return {
			$$typeof: REACT_LAZY_TYPE,
			_payload: {
				_status: -1,
				_result: ctor
			},
			_init: lazyInitializer
		};
	};
	exports.memo = function(type, compare) {
		return {
			$$typeof: REACT_MEMO_TYPE,
			type,
			compare: void 0 === compare ? null : compare
		};
	};
	exports.startTransition = startTransition;
	exports.unstable_useCacheRefresh = function() {
		return ReactSharedInternals.H.useCacheRefresh();
	};
	exports.use = function(usable) {
		return ReactSharedInternals.H.use(usable);
	};
	exports.useActionState = function(action, initialState, permalink) {
		return ReactSharedInternals.H.useActionState(action, initialState, permalink);
	};
	exports.useCallback = function(callback, deps) {
		return ReactSharedInternals.H.useCallback(callback, deps);
	};
	exports.useContext = function(Context) {
		return ReactSharedInternals.H.useContext(Context);
	};
	exports.useDebugValue = function() {};
	exports.useDeferredValue = function(value, initialValue) {
		return ReactSharedInternals.H.useDeferredValue(value, initialValue);
	};
	exports.useEffect = function(create, deps) {
		return ReactSharedInternals.H.useEffect(create, deps);
	};
	exports.useEffectEvent = function(callback) {
		return ReactSharedInternals.H.useEffectEvent(callback);
	};
	exports.useId = function() {
		return ReactSharedInternals.H.useId();
	};
	exports.useImperativeHandle = function(ref, create, deps) {
		return ReactSharedInternals.H.useImperativeHandle(ref, create, deps);
	};
	exports.useInsertionEffect = function(create, deps) {
		return ReactSharedInternals.H.useInsertionEffect(create, deps);
	};
	exports.useLayoutEffect = function(create, deps) {
		return ReactSharedInternals.H.useLayoutEffect(create, deps);
	};
	exports.useMemo = function(create, deps) {
		return ReactSharedInternals.H.useMemo(create, deps);
	};
	exports.useOptimistic = function(passthrough, reducer) {
		return ReactSharedInternals.H.useOptimistic(passthrough, reducer);
	};
	exports.useReducer = function(reducer, initialArg, init) {
		return ReactSharedInternals.H.useReducer(reducer, initialArg, init);
	};
	exports.useRef = function(initialValue) {
		return ReactSharedInternals.H.useRef(initialValue);
	};
	exports.useState = function(initialState) {
		return ReactSharedInternals.H.useState(initialState);
	};
	exports.useSyncExternalStore = function(subscribe, getSnapshot, getServerSnapshot) {
		return ReactSharedInternals.H.useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
	};
	exports.useTransition = function() {
		return ReactSharedInternals.H.useTransition();
	};
	exports.version = "19.3.1";
}));
// node_modules/react/cjs/react.development.js
/**
* @license React
* react.development.js
*
* Copyright (c) Meta Platforms, Inc. and affiliates.
*
* This source code is licensed under the MIT license found in the
* LICENSE file in the root directory of this source tree.
*/
var require_react_development = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	"production" !== process.env.NODE_ENV && (function() {
		function defineDeprecationWarning(methodName, info) {
			Object.defineProperty(Component.prototype, methodName, { get: function() {
				console.warn("%s(...) is deprecated in plain JavaScript React classes. %s", info[0], info[1]);
			} });
		}
		function getIteratorFn(maybeIterable) {
			if (null === maybeIterable || "object" !== typeof maybeIterable) return null;
			maybeIterable = MAYBE_ITERATOR_SYMBOL && maybeIterable[MAYBE_ITERATOR_SYMBOL] || maybeIterable["@@iterator"];
			return "function" === typeof maybeIterable ? maybeIterable : null;
		}
		function warnNoop(publicInstance, callerName) {
			publicInstance = (publicInstance = publicInstance.constructor) && (publicInstance.displayName || publicInstance.name) || "ReactClass";
			var warningKey = publicInstance + "." + callerName;
			didWarnStateUpdateForUnmountedComponent[warningKey] || (console.error("Can't call %s on a component that is not yet mounted. This is a no-op, but it might indicate a bug in your application. Instead, assign to `this.state` directly or define a `state = {};` class property with the desired state in the %s component.", callerName, publicInstance), didWarnStateUpdateForUnmountedComponent[warningKey] = !0);
		}
		function Component(props, context, updater) {
			this.props = props;
			this.context = context;
			this.refs = emptyObject;
			this.updater = updater || ReactNoopUpdateQueue;
		}
		function ComponentDummy() {}
		function PureComponent(props, context, updater) {
			this.props = props;
			this.context = context;
			this.refs = emptyObject;
			this.updater = updater || ReactNoopUpdateQueue;
		}
		function noop() {}
		function testStringCoercion(value) {
			return "" + value;
		}
		function checkKeyStringCoercion(value) {
			try {
				testStringCoercion(value);
				var JSCompiler_inline_result = !1;
			} catch (e) {
				JSCompiler_inline_result = !0;
			}
			if (JSCompiler_inline_result) {
				JSCompiler_inline_result = console;
				var JSCompiler_temp_const = JSCompiler_inline_result.error;
				var JSCompiler_inline_result$jscomp$0 = "function" === typeof Symbol && Symbol.toStringTag && value[Symbol.toStringTag] || value.constructor.name || "Object";
				JSCompiler_temp_const.call(JSCompiler_inline_result, "The provided key is an unsupported type %s. This value must be coerced to a string before using it here.", JSCompiler_inline_result$jscomp$0);
				return testStringCoercion(value);
			}
		}
		function getComponentNameFromType(type) {
			if (null == type) return null;
			if ("function" === typeof type) return type.$$typeof === REACT_CLIENT_REFERENCE ? null : type.displayName || type.name || null;
			if ("string" === typeof type) return type;
			switch (type) {
				case REACT_FRAGMENT_TYPE: return "Fragment";
				case REACT_PROFILER_TYPE: return "Profiler";
				case REACT_STRICT_MODE_TYPE: return "StrictMode";
				case REACT_SUSPENSE_TYPE: return "Suspense";
				case REACT_SUSPENSE_LIST_TYPE: return "SuspenseList";
				case REACT_ACTIVITY_TYPE: return "Activity";
				case REACT_VIEW_TRANSITION_TYPE: return "ViewTransition";
			}
			if ("object" === typeof type) switch ("number" === typeof type.tag && console.error("Received an unexpected object in getComponentNameFromType(). This is likely a bug in React. Please file an issue."), type.$$typeof) {
				case REACT_PORTAL_TYPE: return "Portal";
				case REACT_CONTEXT_TYPE: return type.displayName || "Context";
				case REACT_CONSUMER_TYPE: return (type._context.displayName || "Context") + ".Consumer";
				case REACT_FORWARD_REF_TYPE:
					var innerType = type.render;
					type = type.displayName;
					type || (type = innerType.displayName || innerType.name || "", type = "" !== type ? "ForwardRef(" + type + ")" : "ForwardRef");
					return type;
				case REACT_MEMO_TYPE: return innerType = type.displayName || null, null !== innerType ? innerType : getComponentNameFromType(type.type) || "Memo";
				case REACT_LAZY_TYPE:
					innerType = type._payload;
					type = type._init;
					try {
						return getComponentNameFromType(type(innerType));
					} catch (x) {}
			}
			return null;
		}
		function getTaskName(type) {
			if (type === REACT_FRAGMENT_TYPE) return "<>";
			if ("object" === typeof type && null !== type && type.$$typeof === REACT_LAZY_TYPE) return "<...>";
			try {
				var name = getComponentNameFromType(type);
				return name ? "<" + name + ">" : "<...>";
			} catch (x) {
				return "<...>";
			}
		}
		function getOwner() {
			var dispatcher = ReactSharedInternals.A;
			return null === dispatcher ? null : dispatcher.getOwner();
		}
		function UnknownOwner() {
			return Error("react-stack-top-frame");
		}
		function hasValidKey(config) {
			if (hasOwnProperty.call(config, "key")) {
				var getter = Object.getOwnPropertyDescriptor(config, "key").get;
				if (getter && getter.isReactWarning) return !1;
			}
			return void 0 !== config.key;
		}
		function defineKeyPropWarningGetter(props, displayName) {
			function warnAboutAccessingKey() {
				specialPropKeyWarningShown || (specialPropKeyWarningShown = !0, console.error("%s: `key` is not a prop. Trying to access it will result in `undefined` being returned. If you need to access the same value within the child component, you should pass it as a different prop. (https://react.dev/link/special-props)", displayName));
			}
			warnAboutAccessingKey.isReactWarning = !0;
			Object.defineProperty(props, "key", {
				get: warnAboutAccessingKey,
				configurable: !0
			});
		}
		function elementRefGetterWithDeprecationWarning() {
			var componentName = getComponentNameFromType(this.type);
			didWarnAboutElementRef[componentName] || (didWarnAboutElementRef[componentName] = !0, console.error("Accessing element.ref was removed in React 19. ref is now a regular prop. It will be removed from the JSX Element type in a future release."));
			componentName = this.props.ref;
			return void 0 !== componentName ? componentName : null;
		}
		function ReactElement(type, key, props, owner, debugStack, debugTask) {
			var refProp = props.ref;
			type = {
				$$typeof: REACT_ELEMENT_TYPE,
				type,
				key,
				props,
				_owner: owner
			};
			null !== (void 0 !== refProp ? refProp : null) ? Object.defineProperty(type, "ref", {
				enumerable: !1,
				get: elementRefGetterWithDeprecationWarning
			}) : Object.defineProperty(type, "ref", {
				enumerable: !1,
				value: null
			});
			type._store = {};
			Object.defineProperty(type._store, "validated", {
				configurable: !1,
				enumerable: !1,
				writable: !0,
				value: 0
			});
			Object.defineProperty(type, "_debugInfo", {
				configurable: !1,
				enumerable: !1,
				writable: !0,
				value: null
			});
			Object.defineProperty(type, "_debugStack", {
				configurable: !1,
				enumerable: !1,
				writable: !0,
				value: debugStack
			});
			Object.defineProperty(type, "_debugTask", {
				configurable: !1,
				enumerable: !1,
				writable: !0,
				value: debugTask
			});
			Object.freeze && (Object.freeze(type.props), Object.freeze(type));
			return type;
		}
		function cloneAndReplaceKey(oldElement, newKey) {
			newKey = ReactElement(oldElement.type, newKey, oldElement.props, oldElement._owner, oldElement._debugStack, oldElement._debugTask);
			oldElement._store && (newKey._store.validated = oldElement._store.validated);
			return newKey;
		}
		function validateChildKeys(node) {
			isValidElement(node) ? node._store && (node._store.validated = 1) : "object" === typeof node && null !== node && node.$$typeof === REACT_LAZY_TYPE && ("fulfilled" === node._payload.status ? isValidElement(node._payload.value) && node._payload.value._store && (node._payload.value._store.validated = 1) : node._store && (node._store.validated = 1));
		}
		function isValidElement(object) {
			return "object" === typeof object && null !== object && object.$$typeof === REACT_ELEMENT_TYPE;
		}
		function escape(key) {
			var escaperLookup = {
				"=": "=0",
				":": "=2"
			};
			return "$" + key.replace(/[=:]/g, function(match) {
				return escaperLookup[match];
			});
		}
		function getElementKey(element, index) {
			return "object" === typeof element && null !== element && null != element.key ? (checkKeyStringCoercion(element.key), escape("" + element.key)) : index.toString(36);
		}
		function resolveThenable(thenable) {
			switch (thenable.status) {
				case "fulfilled": return thenable.value;
				case "rejected": throw thenable.reason;
				default: switch ("string" === typeof thenable.status ? thenable.then(noop, noop) : (thenable.status = "pending", thenable.then(function(fulfilledValue) {
					"pending" === thenable.status && (thenable.status = "fulfilled", thenable.value = fulfilledValue);
				}, function(error) {
					"pending" === thenable.status && (thenable.status = "rejected", thenable.reason = error);
				})), thenable.status) {
					case "fulfilled": return thenable.value;
					case "rejected": throw thenable.reason;
				}
			}
			throw thenable;
		}
		function mapIntoArray(children, array, escapedPrefix, nameSoFar, callback) {
			var type = typeof children;
			if ("undefined" === type || "boolean" === type) children = null;
			var invokeCallback = !1;
			if (null === children) invokeCallback = !0;
			else switch (type) {
				case "bigint":
				case "string":
				case "number":
					invokeCallback = !0;
					break;
				case "object": switch (children.$$typeof) {
					case REACT_ELEMENT_TYPE:
					case REACT_PORTAL_TYPE:
						invokeCallback = !0;
						break;
					case REACT_LAZY_TYPE: return invokeCallback = children._init, mapIntoArray(invokeCallback(children._payload), array, escapedPrefix, nameSoFar, callback);
				}
			}
			if (invokeCallback) {
				invokeCallback = children;
				callback = callback(invokeCallback);
				var childKey = "" === nameSoFar ? "." + getElementKey(invokeCallback, 0) : nameSoFar;
				isArrayImpl(callback) ? (escapedPrefix = "", null != childKey && (escapedPrefix = childKey.replace(userProvidedKeyEscapeRegex, "$&/") + "/"), mapIntoArray(callback, array, escapedPrefix, "", function(c) {
					return c;
				})) : null != callback && (isValidElement(callback) && (null != callback.key && (invokeCallback && invokeCallback.key === callback.key || checkKeyStringCoercion(callback.key)), escapedPrefix = cloneAndReplaceKey(callback, escapedPrefix + (null == callback.key || invokeCallback && invokeCallback.key === callback.key ? "" : ("" + callback.key).replace(userProvidedKeyEscapeRegex, "$&/") + "/") + childKey), "" !== nameSoFar && null != invokeCallback && isValidElement(invokeCallback) && null == invokeCallback.key && invokeCallback._store && !invokeCallback._store.validated && (escapedPrefix._store.validated = 2), callback = escapedPrefix), array.push(callback));
				return 1;
			}
			invokeCallback = 0;
			childKey = "" === nameSoFar ? "." : nameSoFar + ":";
			if (isArrayImpl(children)) for (var i = 0; i < children.length; i++) nameSoFar = children[i], type = childKey + getElementKey(nameSoFar, i), invokeCallback += mapIntoArray(nameSoFar, array, escapedPrefix, type, callback);
			else if (i = getIteratorFn(children), "function" === typeof i) for (i === children.entries && (didWarnAboutMaps || console.warn("Using Maps as children is not supported. Use an array of keyed ReactElements instead."), didWarnAboutMaps = !0), children = i.call(children), i = 0; !(nameSoFar = children.next()).done;) nameSoFar = nameSoFar.value, type = childKey + getElementKey(nameSoFar, i++), invokeCallback += mapIntoArray(nameSoFar, array, escapedPrefix, type, callback);
			else if ("object" === type) {
				if ("function" === typeof children.then) return mapIntoArray(resolveThenable(children), array, escapedPrefix, nameSoFar, callback);
				array = String(children);
				throw Error("Objects are not valid as a React child (found: " + ("[object Object]" === array ? "object with keys {" + Object.keys(children).join(", ") + "}" : array) + "). If you meant to render a collection of children, use an array instead.");
			}
			return invokeCallback;
		}
		function mapChildren(children, func, context) {
			if (null == children) return children;
			var result = [], count = 0;
			mapIntoArray(children, result, "", "", function(child) {
				return func.call(context, child, count++);
			});
			return result;
		}
		function lazyInitializer(payload) {
			if (-1 === payload._status) {
				var resolveDebugValue = null, rejectDebugValue = null, ioInfo = payload._ioInfo;
				null != ioInfo && (ioInfo.start = ioInfo.end = performance.now(), ioInfo.value = new Promise(function(resolve, reject) {
					resolveDebugValue = resolve;
					rejectDebugValue = reject;
				}));
				ioInfo = payload._result;
				var thenable = ioInfo();
				thenable.then(function(moduleObject) {
					if (0 === payload._status || -1 === payload._status) {
						payload._status = 1;
						payload._result = moduleObject;
						var _ioInfo = payload._ioInfo;
						if (null != _ioInfo) {
							_ioInfo.end = performance.now();
							var debugValue = null == moduleObject ? void 0 : moduleObject.default;
							resolveDebugValue(debugValue);
							_ioInfo.value.status = "fulfilled";
							_ioInfo.value.value = debugValue;
						}
						void 0 === thenable.status && (thenable.status = "fulfilled", thenable.value = moduleObject);
					}
				}, function(error) {
					if (0 === payload._status || -1 === payload._status) {
						payload._status = 2;
						payload._result = error;
						var _ioInfo2 = payload._ioInfo;
						null != _ioInfo2 && (_ioInfo2.end = performance.now(), _ioInfo2.value.then(noop, noop), rejectDebugValue(error), _ioInfo2.value.status = "rejected", _ioInfo2.value.reason = error);
						void 0 === thenable.status && (thenable.status = "rejected", thenable.reason = error);
					}
				});
				ioInfo = payload._ioInfo;
				if (null != ioInfo) {
					var displayName = thenable.displayName;
					"string" === typeof displayName && (ioInfo.name = displayName);
				}
				-1 === payload._status && (payload._status = 0, payload._result = thenable);
			}
			if (1 === payload._status) return ioInfo = payload._result, void 0 === ioInfo && console.error("lazy: Expected the result of a dynamic import() call. Instead received: %s\n\nYour code should look like: \n  const MyComponent = lazy(() => import('./MyComponent'))\n\nDid you accidentally put curly braces around the import?", ioInfo), "default" in ioInfo || console.error("lazy: Expected the result of a dynamic import() call. Instead received: %s\n\nYour code should look like: \n  const MyComponent = lazy(() => import('./MyComponent'))", ioInfo), ioInfo.default;
			throw payload._result;
		}
		function resolveDispatcher() {
			var dispatcher = ReactSharedInternals.H;
			null === dispatcher && console.error("Invalid hook call. Hooks can only be called inside of the body of a function component. This could happen for one of the following reasons:\n1. You might have mismatching versions of React and the renderer (such as React DOM)\n2. You might be breaking the Rules of Hooks\n3. You might have more than one copy of React in the same app\nSee https://react.dev/link/invalid-hook-call for tips about how to debug and fix this problem.");
			return dispatcher;
		}
		function releaseAsyncTransition() {
			ReactSharedInternals.asyncTransitions--;
		}
		function startTransition(scope) {
			var prevTransition = ReactSharedInternals.T, currentTransition = {};
			currentTransition.types = null !== prevTransition ? prevTransition.types : null;
			currentTransition._updatedFibers = /* @__PURE__ */ new Set();
			ReactSharedInternals.T = currentTransition;
			try {
				var returnValue = scope(), onStartTransitionFinish = ReactSharedInternals.S;
				null !== onStartTransitionFinish && onStartTransitionFinish(currentTransition, returnValue);
				"object" === typeof returnValue && null !== returnValue && "function" === typeof returnValue.then && (ReactSharedInternals.asyncTransitions++, returnValue.then(releaseAsyncTransition, releaseAsyncTransition), returnValue.then(noop, reportGlobalError));
			} catch (error) {
				reportGlobalError(error);
			} finally {
				null === prevTransition && currentTransition._updatedFibers && (scope = currentTransition._updatedFibers.size, currentTransition._updatedFibers.clear(), 10 < scope && console.warn("Detected a large number of updates inside startTransition. If this is due to a subscription please re-write it to use React provided hooks. Otherwise concurrent mode guarantees are off the table.")), null !== prevTransition && null !== currentTransition.types && (null !== prevTransition.types && prevTransition.types !== currentTransition.types && console.error("We expected inner Transitions to have transferred the outer types set and that you cannot add to the outer Transition while inside the inner.This is a bug in React."), prevTransition.types = currentTransition.types), ReactSharedInternals.T = prevTransition;
			}
		}
		function addTransitionType(type) {
			var transition = ReactSharedInternals.T;
			if (null !== transition) {
				var transitionTypes = transition.types;
				null === transitionTypes ? transition.types = [type] : -1 === transitionTypes.indexOf(type) && transitionTypes.push(type);
			} else 0 === ReactSharedInternals.asyncTransitions && console.error("addTransitionType can only be called inside a `startTransition()` callback. It must be associated with a specific Transition."), startTransition(addTransitionType.bind(null, type));
		}
		function enqueueTask(task) {
			if (null === enqueueTaskImpl) try {
				var requireString = ("require" + Math.random()).slice(0, 7);
				enqueueTaskImpl = (module && module[requireString]).call(module, "timers").setImmediate;
			} catch (_err) {
				enqueueTaskImpl = function(callback) {
					!1 === didWarnAboutMessageChannel && (didWarnAboutMessageChannel = !0, "undefined" === typeof MessageChannel && console.error("This browser does not have a MessageChannel implementation, so enqueuing tasks via await act(async () => ...) will fail. Please file an issue at https://github.com/facebook/react/issues if you encounter this warning."));
					var channel = new MessageChannel();
					channel.port1.onmessage = callback;
					channel.port2.postMessage(void 0);
				};
			}
			return enqueueTaskImpl(task);
		}
		function aggregateErrors(errors) {
			return 1 < errors.length && "function" === typeof AggregateError ? new AggregateError(errors) : errors[0];
		}
		function popActScope(prevActQueue, prevActScopeDepth) {
			prevActScopeDepth !== actScopeDepth - 1 && console.error("You seem to have overlapping act() calls, this is not supported. Be sure to await previous act() calls before making a new one. ");
			actScopeDepth = prevActScopeDepth;
		}
		function recursivelyFlushAsyncActWork(returnValue, resolve, reject) {
			var queue = ReactSharedInternals.actQueue;
			if (null !== queue) if (0 !== queue.length) try {
				flushActQueue(queue);
				enqueueTask(function() {
					return recursivelyFlushAsyncActWork(returnValue, resolve, reject);
				});
				return;
			} catch (error) {
				ReactSharedInternals.thrownErrors.push(error);
			}
			else ReactSharedInternals.actQueue = null;
			0 < ReactSharedInternals.thrownErrors.length ? (queue = aggregateErrors(ReactSharedInternals.thrownErrors), ReactSharedInternals.thrownErrors.length = 0, reject(queue)) : resolve(returnValue);
		}
		function flushActQueue(queue) {
			if (!isFlushing) {
				isFlushing = !0;
				var i = 0;
				try {
					for (; i < queue.length; i++) {
						var callback = queue[i];
						do {
							ReactSharedInternals.didUsePromise = !1;
							var continuation = callback(!1);
							if (null !== continuation) {
								if (ReactSharedInternals.didUsePromise) {
									queue[i] = callback;
									queue.splice(0, i);
									return;
								}
								callback = continuation;
							} else break;
						} while (1);
					}
					queue.length = 0;
				} catch (error) {
					queue.splice(0, i + 1), ReactSharedInternals.thrownErrors.push(error);
				} finally {
					isFlushing = !1;
				}
			}
		}
		"undefined" !== typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ && "function" === typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStart && __REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStart(Error());
		var REACT_ELEMENT_TYPE = Symbol.for("react.transitional.element"), REACT_PORTAL_TYPE = Symbol.for("react.portal"), REACT_FRAGMENT_TYPE = Symbol.for("react.fragment"), REACT_STRICT_MODE_TYPE = Symbol.for("react.strict_mode"), REACT_PROFILER_TYPE = Symbol.for("react.profiler"), REACT_CONSUMER_TYPE = Symbol.for("react.consumer"), REACT_CONTEXT_TYPE = Symbol.for("react.context"), REACT_FORWARD_REF_TYPE = Symbol.for("react.forward_ref"), REACT_SUSPENSE_TYPE = Symbol.for("react.suspense"), REACT_SUSPENSE_LIST_TYPE = Symbol.for("react.suspense_list"), REACT_MEMO_TYPE = Symbol.for("react.memo"), REACT_LAZY_TYPE = Symbol.for("react.lazy"), REACT_ACTIVITY_TYPE = Symbol.for("react.activity"), REACT_VIEW_TRANSITION_TYPE = Symbol.for("react.view_transition"), MAYBE_ITERATOR_SYMBOL = Symbol.iterator, didWarnStateUpdateForUnmountedComponent = {}, ReactNoopUpdateQueue = {
			isMounted: function() {
				return !1;
			},
			enqueueForceUpdate: function(publicInstance) {
				warnNoop(publicInstance, "forceUpdate");
			},
			enqueueReplaceState: function(publicInstance) {
				warnNoop(publicInstance, "replaceState");
			},
			enqueueSetState: function(publicInstance) {
				warnNoop(publicInstance, "setState");
			}
		}, assign = Object.assign, emptyObject = {};
		Object.freeze(emptyObject);
		Component.prototype.isReactComponent = {};
		Component.prototype.setState = function(partialState, callback) {
			if ("object" !== typeof partialState && "function" !== typeof partialState && null != partialState) throw Error("takes an object of state variables to update or a function which returns an object of state variables.");
			this.updater.enqueueSetState(this, partialState, callback, "setState");
		};
		Component.prototype.forceUpdate = function(callback) {
			this.updater.enqueueForceUpdate(this, callback, "forceUpdate");
		};
		var deprecatedAPIs = {
			isMounted: ["isMounted", "Instead, make sure to clean up subscriptions and pending requests in componentWillUnmount to prevent memory leaks."],
			replaceState: ["replaceState", "Refactor your code to use setState instead (see https://github.com/facebook/react/issues/3236)."]
		};
		for (fnName in deprecatedAPIs) deprecatedAPIs.hasOwnProperty(fnName) && defineDeprecationWarning(fnName, deprecatedAPIs[fnName]);
		ComponentDummy.prototype = Component.prototype;
		deprecatedAPIs = PureComponent.prototype = new ComponentDummy();
		deprecatedAPIs.constructor = PureComponent;
		assign(deprecatedAPIs, Component.prototype);
		deprecatedAPIs.isPureReactComponent = !0;
		var isArrayImpl = Array.isArray, REACT_CLIENT_REFERENCE = Symbol.for("react.client.reference"), ReactSharedInternals = {
			H: null,
			A: null,
			T: null,
			S: null,
			actQueue: null,
			asyncTransitions: 0,
			isBatchingLegacy: !1,
			didScheduleLegacyUpdate: !1,
			didUsePromise: !1,
			thrownErrors: [],
			getCurrentStack: null,
			recentlyCreatedOwnerStacks: 0
		}, hasOwnProperty = Object.prototype.hasOwnProperty, createTask = console.createTask ? console.createTask : function() {
			return null;
		};
		deprecatedAPIs = { react_stack_bottom_frame: function(callStackForError) {
			return callStackForError();
		} };
		var specialPropKeyWarningShown, didWarnAboutOldJSXRuntime;
		var didWarnAboutElementRef = {};
		var unknownOwnerDebugStack = deprecatedAPIs.react_stack_bottom_frame.bind(deprecatedAPIs, UnknownOwner)();
		var unknownOwnerDebugTask = createTask(getTaskName(UnknownOwner));
		var didWarnAboutMaps = !1, userProvidedKeyEscapeRegex = /\/+/g, reportGlobalError = "function" === typeof reportError ? reportError : function(error) {
			if ("object" === typeof window && "function" === typeof window.ErrorEvent) {
				var event = new window.ErrorEvent("error", {
					bubbles: !0,
					cancelable: !0,
					message: "object" === typeof error && null !== error && "string" === typeof error.message ? String(error.message) : String(error),
					error
				});
				if (!window.dispatchEvent(event)) return;
			} else if ("object" === typeof process && "function" === typeof process.emit) {
				process.emit("uncaughtException", error);
				return;
			}
			console.error(error);
		}, didWarnAboutMessageChannel = !1, enqueueTaskImpl = null, actScopeDepth = 0, didWarnNoAwaitAct = !1, isFlushing = !1, queueSeveralMicrotasks = "function" === typeof queueMicrotask ? function(callback) {
			queueMicrotask(function() {
				return queueMicrotask(callback);
			});
		} : enqueueTask;
		deprecatedAPIs = Object.freeze({
			__proto__: null,
			c: function(size) {
				return resolveDispatcher().useMemoCache(size);
			}
		});
		var fnName = {
			map: mapChildren,
			forEach: function(children, forEachFunc, forEachContext) {
				mapChildren(children, function() {
					forEachFunc.apply(this, arguments);
				}, forEachContext);
			},
			count: function(children) {
				var n = 0;
				mapChildren(children, function() {
					n++;
				});
				return n;
			},
			toArray: function(children) {
				return mapChildren(children, function(child) {
					return child;
				}) || [];
			},
			only: function(children) {
				if (!isValidElement(children)) throw Error("React.Children.only expected to receive a single React element child.");
				return children;
			}
		};
		exports.Activity = REACT_ACTIVITY_TYPE;
		exports.Children = fnName;
		exports.Component = Component;
		exports.Fragment = REACT_FRAGMENT_TYPE;
		exports.Profiler = REACT_PROFILER_TYPE;
		exports.PureComponent = PureComponent;
		exports.StrictMode = REACT_STRICT_MODE_TYPE;
		exports.Suspense = REACT_SUSPENSE_TYPE;
		exports.ViewTransition = REACT_VIEW_TRANSITION_TYPE;
		exports.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = ReactSharedInternals;
		exports.__COMPILER_RUNTIME = deprecatedAPIs;
		exports.act = function(callback) {
			var prevActQueue = ReactSharedInternals.actQueue, prevActScopeDepth = actScopeDepth;
			actScopeDepth++;
			var queue = ReactSharedInternals.actQueue = null !== prevActQueue ? prevActQueue : [], didAwaitActCall = !1;
			try {
				var result = callback();
			} catch (error) {
				ReactSharedInternals.thrownErrors.push(error);
			}
			if (0 < ReactSharedInternals.thrownErrors.length) throw popActScope(prevActQueue, prevActScopeDepth), callback = aggregateErrors(ReactSharedInternals.thrownErrors), ReactSharedInternals.thrownErrors.length = 0, callback;
			if (null !== result && "object" === typeof result && "function" === typeof result.then) {
				var thenable = result;
				queueSeveralMicrotasks(function() {
					didAwaitActCall || didWarnNoAwaitAct || (didWarnNoAwaitAct = !0, console.error("You called act(async () => ...) without await. This could lead to unexpected testing behaviour, interleaving multiple act calls and mixing their scopes. You should - await act(async () => ...);"));
				});
				return { then: function(resolve, reject) {
					didAwaitActCall = !0;
					thenable.then(function(returnValue) {
						popActScope(prevActQueue, prevActScopeDepth);
						if (0 === prevActScopeDepth) {
							try {
								flushActQueue(queue), enqueueTask(function() {
									return recursivelyFlushAsyncActWork(returnValue, resolve, reject);
								});
							} catch (error$0) {
								ReactSharedInternals.thrownErrors.push(error$0);
							}
							if (0 < ReactSharedInternals.thrownErrors.length) {
								var _thrownError = aggregateErrors(ReactSharedInternals.thrownErrors);
								ReactSharedInternals.thrownErrors.length = 0;
								reject(_thrownError);
							}
						} else resolve(returnValue);
					}, function(error) {
						popActScope(prevActQueue, prevActScopeDepth);
						0 < ReactSharedInternals.thrownErrors.length ? (error = aggregateErrors(ReactSharedInternals.thrownErrors), ReactSharedInternals.thrownErrors.length = 0, reject(error)) : reject(error);
					});
				} };
			}
			var returnValue$jscomp$0 = result;
			popActScope(prevActQueue, prevActScopeDepth);
			0 === prevActScopeDepth && (flushActQueue(queue), 0 !== queue.length && queueSeveralMicrotasks(function() {
				didAwaitActCall || didWarnNoAwaitAct || (didWarnNoAwaitAct = !0, console.error("A component suspended inside an `act` scope, but the `act` call was not awaited. When testing React components that depend on asynchronous data, you must await the result:\n\nawait act(() => ...)"));
			}), ReactSharedInternals.actQueue = null);
			if (0 < ReactSharedInternals.thrownErrors.length) throw callback = aggregateErrors(ReactSharedInternals.thrownErrors), ReactSharedInternals.thrownErrors.length = 0, callback;
			return { then: function(resolve, reject) {
				didAwaitActCall = !0;
				0 === prevActScopeDepth ? (ReactSharedInternals.actQueue = queue, enqueueTask(function() {
					return recursivelyFlushAsyncActWork(returnValue$jscomp$0, resolve, reject);
				})) : resolve(returnValue$jscomp$0);
			} };
		};
		exports.addTransitionType = addTransitionType;
		exports.cache = function(fn) {
			return function() {
				return fn.apply(null, arguments);
			};
		};
		exports.cacheSignal = function() {
			return null;
		};
		exports.captureOwnerStack = function() {
			var getCurrentStack = ReactSharedInternals.getCurrentStack;
			return null === getCurrentStack ? null : getCurrentStack();
		};
		exports.cloneElement = function(element, config, children) {
			if (null === element || void 0 === element) throw Error("The argument must be a React element, but you passed " + element + ".");
			var props = assign({}, element.props), key = element.key, owner = element._owner;
			if (null != config) {
				var JSCompiler_inline_result;
				a: {
					if (hasOwnProperty.call(config, "ref") && (JSCompiler_inline_result = Object.getOwnPropertyDescriptor(config, "ref").get) && JSCompiler_inline_result.isReactWarning) {
						JSCompiler_inline_result = !1;
						break a;
					}
					JSCompiler_inline_result = void 0 !== config.ref;
				}
				JSCompiler_inline_result && (owner = getOwner());
				hasValidKey(config) && (checkKeyStringCoercion(config.key), key = "" + config.key);
				for (propName in config) !hasOwnProperty.call(config, propName) || "key" === propName || "__self" === propName || "__source" === propName || "ref" === propName && void 0 === config.ref || (props[propName] = config[propName]);
			}
			var propName = arguments.length - 2;
			if (1 === propName) props.children = children;
			else if (1 < propName) {
				JSCompiler_inline_result = Array(propName);
				for (var i = 0; i < propName; i++) JSCompiler_inline_result[i] = arguments[i + 2];
				props.children = JSCompiler_inline_result;
			}
			props = ReactElement(element.type, key, props, owner, element._debugStack, element._debugTask);
			for (key = 2; key < arguments.length; key++) validateChildKeys(arguments[key]);
			return props;
		};
		exports.createContext = function(defaultValue) {
			defaultValue = {
				$$typeof: REACT_CONTEXT_TYPE,
				_currentValue: defaultValue,
				_currentValue2: defaultValue,
				_threadCount: 0,
				Provider: null,
				Consumer: null
			};
			defaultValue.Provider = defaultValue;
			defaultValue.Consumer = {
				$$typeof: REACT_CONSUMER_TYPE,
				_context: defaultValue
			};
			defaultValue._currentRenderer = null;
			defaultValue._currentRenderer2 = null;
			return defaultValue;
		};
		exports.createElement = function(type, config, children) {
			for (var i = 2; i < arguments.length; i++) validateChildKeys(arguments[i]);
			var propName;
			i = {};
			var key = null;
			if (null != config) for (propName in didWarnAboutOldJSXRuntime || !("__self" in config) || "key" in config || (didWarnAboutOldJSXRuntime = !0, console.warn("Your app (or one of its dependencies) is using an outdated JSX transform. Update to the modern JSX transform for faster performance: https://react.dev/link/new-jsx-transform")), hasValidKey(config) && (checkKeyStringCoercion(config.key), key = "" + config.key), config) hasOwnProperty.call(config, propName) && "key" !== propName && "__self" !== propName && "__source" !== propName && (i[propName] = config[propName]);
			var childrenLength = arguments.length - 2;
			if (1 === childrenLength) i.children = children;
			else if (1 < childrenLength) {
				for (var childArray = Array(childrenLength), _i = 0; _i < childrenLength; _i++) childArray[_i] = arguments[_i + 2];
				Object.freeze && Object.freeze(childArray);
				i.children = childArray;
			}
			if (type && type.defaultProps) for (propName in childrenLength = type.defaultProps, childrenLength) void 0 === i[propName] && (i[propName] = childrenLength[propName]);
			key && defineKeyPropWarningGetter(i, "function" === typeof type ? type.displayName || type.name || "Unknown" : type);
			(propName = 1e4 > ReactSharedInternals.recentlyCreatedOwnerStacks++) ? (childArray = Error.stackTraceLimit, Error.stackTraceLimit = 10, childrenLength = Error("react-stack-top-frame"), Error.stackTraceLimit = childArray) : childrenLength = unknownOwnerDebugStack;
			return ReactElement(type, key, i, getOwner(), childrenLength, propName ? createTask(getTaskName(type)) : unknownOwnerDebugTask);
		};
		exports.createRef = function() {
			var refObject = { current: null };
			Object.seal(refObject);
			return refObject;
		};
		exports.forwardRef = function(render) {
			null != render && render.$$typeof === REACT_MEMO_TYPE ? console.error("forwardRef requires a render function but received a `memo` component. Instead of forwardRef(memo(...)), use memo(forwardRef(...)).") : "function" !== typeof render ? console.error("forwardRef requires a render function but was given %s.", null === render ? "null" : typeof render) : 0 !== render.length && 2 !== render.length && console.error("forwardRef render functions accept exactly two parameters: props and ref. %s", 1 === render.length ? "Did you forget to use the ref parameter?" : "Any additional parameter will be undefined.");
			null != render && null != render.defaultProps && console.error("forwardRef render functions do not support defaultProps. Did you accidentally pass a React component?");
			var elementType = {
				$$typeof: REACT_FORWARD_REF_TYPE,
				render
			}, ownName;
			Object.defineProperty(elementType, "displayName", {
				enumerable: !1,
				configurable: !0,
				get: function() {
					return ownName;
				},
				set: function(name) {
					ownName = name;
					render.name || render.displayName || (Object.defineProperty(render, "name", { value: name }), render.displayName = name);
				}
			});
			return elementType;
		};
		exports.isValidElement = isValidElement;
		exports.lazy = function(ctor) {
			ctor = {
				_status: -1,
				_result: ctor
			};
			var lazyType = {
				$$typeof: REACT_LAZY_TYPE,
				_payload: ctor,
				_init: lazyInitializer
			}, ioInfo = {
				name: "lazy",
				start: -1,
				end: -1,
				value: null,
				owner: null,
				debugStack: Error("react-stack-top-frame"),
				debugTask: console.createTask ? console.createTask("lazy()") : null
			};
			ctor._ioInfo = ioInfo;
			lazyType._debugInfo = [{ awaited: ioInfo }];
			return lazyType;
		};
		exports.memo = function(type, compare) {
			type ?? console.error("memo: The first argument must be a component. Instead received: %s", null === type ? "null" : typeof type);
			compare = {
				$$typeof: REACT_MEMO_TYPE,
				type,
				compare: void 0 === compare ? null : compare
			};
			var ownName;
			Object.defineProperty(compare, "displayName", {
				enumerable: !1,
				configurable: !0,
				get: function() {
					return ownName;
				},
				set: function(name) {
					ownName = name;
					type.name || type.displayName || (Object.defineProperty(type, "name", { value: name }), type.displayName = name);
				}
			});
			return compare;
		};
		exports.startTransition = startTransition;
		exports.unstable_useCacheRefresh = function() {
			return resolveDispatcher().useCacheRefresh();
		};
		exports.use = function(usable) {
			return resolveDispatcher().use(usable);
		};
		exports.useActionState = function(action, initialState, permalink) {
			return resolveDispatcher().useActionState(action, initialState, permalink);
		};
		exports.useCallback = function(callback, deps) {
			return resolveDispatcher().useCallback(callback, deps);
		};
		exports.useContext = function(Context) {
			var dispatcher = resolveDispatcher();
			Context.$$typeof === REACT_CONSUMER_TYPE && console.error("Calling useContext(Context.Consumer) is not supported and will cause bugs. Did you mean to call useContext(Context) instead?");
			return dispatcher.useContext(Context);
		};
		exports.useDebugValue = function(value, formatterFn) {
			return resolveDispatcher().useDebugValue(value, formatterFn);
		};
		exports.useDeferredValue = function(value, initialValue) {
			return resolveDispatcher().useDeferredValue(value, initialValue);
		};
		exports.useEffect = function(create, deps) {
			create ?? console.warn("React Hook useEffect requires an effect callback. Did you forget to pass a callback to the hook?");
			return resolveDispatcher().useEffect(create, deps);
		};
		exports.useEffectEvent = function(callback) {
			return resolveDispatcher().useEffectEvent(callback);
		};
		exports.useId = function() {
			return resolveDispatcher().useId();
		};
		exports.useImperativeHandle = function(ref, create, deps) {
			return resolveDispatcher().useImperativeHandle(ref, create, deps);
		};
		exports.useInsertionEffect = function(create, deps) {
			create ?? console.warn("React Hook useInsertionEffect requires an effect callback. Did you forget to pass a callback to the hook?");
			return resolveDispatcher().useInsertionEffect(create, deps);
		};
		exports.useLayoutEffect = function(create, deps) {
			create ?? console.warn("React Hook useLayoutEffect requires an effect callback. Did you forget to pass a callback to the hook?");
			return resolveDispatcher().useLayoutEffect(create, deps);
		};
		exports.useMemo = function(create, deps) {
			return resolveDispatcher().useMemo(create, deps);
		};
		exports.useOptimistic = function(passthrough, reducer) {
			return resolveDispatcher().useOptimistic(passthrough, reducer);
		};
		exports.useReducer = function(reducer, initialArg, init) {
			return resolveDispatcher().useReducer(reducer, initialArg, init);
		};
		exports.useRef = function(initialValue) {
			return resolveDispatcher().useRef(initialValue);
		};
		exports.useState = function(initialState) {
			return resolveDispatcher().useState(initialState);
		};
		exports.useSyncExternalStore = function(subscribe, getSnapshot, getServerSnapshot) {
			return resolveDispatcher().useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
		};
		exports.useTransition = function() {
			return resolveDispatcher().useTransition();
		};
		exports.version = "19.3.1";
		"undefined" !== typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ && "function" === typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStop && __REACT_DEVTOOLS_GLOBAL_HOOK__.registerInternalModuleStop(Error());
	})();
}));
(/* @__PURE__ */ __commonJSMin(((exports, module) => {
	if (process.env.NODE_ENV === "production") module.exports = require_react_production();
	else module.exports = require_react_development();
})))();
function createStore(initial) {
	let state = initial;
	const subs = /* @__PURE__ */ new Set();
	return {
		get: () => state,
		set(next) {
			const v = typeof next === "function" ? next(state) : next;
			if (Object.is(v, state)) return;
			state = v;
			subs.forEach((f) => f());
		},
		subscribe(fn) {
			subs.add(fn);
			return () => {
				subs.delete(fn);
			};
		}
	};
}
// src/story/bootguard.ts
const K = "mdd-bootguard";
const Q = typeof location !== "undefined" ? new URLSearchParams(location.search) : new URLSearchParams();
const TEST = [
	"lab",
	"vitrine",
	"bench",
	"admin",
	"ir"
].some((k) => Q.has(k)) || Q.get("seguro") === "0";
let fails = 0;
if (!TEST) try {
	const j = JSON.parse(localStorage.getItem(K) ?? "null");
	if (j && typeof j.t === "number" && Date.now() - j.t < 18e5) fails = (j.n ?? 0) + 1;
	localStorage.setItem(K, JSON.stringify({
		n: fails,
		t: Date.now()
	}));
} catch {}
let done = TEST;
const bootGuard = {
	safe: Q.get("seguro") === "1" || fails >= 1,
	fails,
	ok() {
		if (done) return;
		done = true;
		try {
			localStorage.removeItem(K);
		} catch {}
	}
};
function guessLang() {
	const l = (typeof navigator !== "undefined" ? navigator.language || "pt" : "pt").toLowerCase();
	if (l.startsWith("pt")) return "pt";
	if (l.startsWith("es")) return "es";
	return "en";
}
// src/story/config.ts
const KEY = "mdd-config-v1";
const DEFAULT_KEYS = {
	frente: "w",
	tras: "s",
	esquerda: "a",
	direita: "d",
	correr: "shift",
	agir: "e",
	posicionar: "g",
	diario: "j",
	reiniciar: "r"
};
const COARSE_DEV = typeof matchMedia !== "undefined" && matchMedia("(pointer: coarse)").matches;
const DEFAULT_CONFIG = {
	volMaster: 8,
	volMusic: 6,
	volSfx: 8,
	quality: COARSE_DEV ? "media" : "alta",
	shadows: COARSE_DEV ? "baixas" : "altas",
	pixel: "medio",
	brightness: 0,
	fov: 95,
	fpsCap: 0,
	fullscreen: true,
	mouseSens: 5,
	touchSens: 5,
	invertY: false,
	vibration: true,
	padSens: 5,
	padInvertY: false,
	padVibration: true,
	keys: { ...DEFAULT_KEYS },
	uiSize: 100,
	textSpeed: "normal",
	reduceFlash: false,
	reduceMotion: false,
	highContrast: false,
	crosshair: true,
	glyphNotes: false,
	lang: guessLang(),
	langChosen: false,
	errReports: true,
	imageAuto: 1
};
function load() {
	try {
		const raw = localStorage.getItem(KEY);
		if (raw) {
			const j = JSON.parse(raw);
			if (!j.shadows && j.quality === "baixa") j.shadows = "desligadas";
			if (!j.shadows && j.quality === "media") j.shadows = "medias";
			if (COARSE_DEV && j.imageAuto !== 1) {
				if ((j.quality ?? "alta") === "alta" && (j.shadows ?? "medias") === "medias") {
					j.quality = "media";
					j.shadows = "baixas";
				}
				j.imageAuto = 1;
				try {
					localStorage.setItem(KEY, JSON.stringify({ ...j }));
				} catch {}
			}
			return {
				...DEFAULT_CONFIG,
				...j,
				keys: {
					...DEFAULT_KEYS,
					...j.keys ?? {}
				}
			};
		}
		const a = Number(localStorage.getItem("mdd-audio"));
		if (a === 1) return {
			...DEFAULT_CONFIG,
			volMusic: 0
		};
		if (a === 2) return {
			...DEFAULT_CONFIG,
			volMaster: 0
		};
	} catch {}
	return {
		...DEFAULT_CONFIG,
		keys: { ...DEFAULT_KEYS }
	};
}
const firstConfig = (c) => bootGuard.safe ? {
	...c,
	quality: "baixa",
	shadows: "desligadas"
} : c;
const configStore = createStore(firstConfig(load()));
const BENCH = typeof location !== "undefined" && new URLSearchParams(location.search).has("bench");
configStore.subscribe(() => {
	if (BENCH || bootGuard.safe) return;
	try {
		localStorage.setItem(KEY, JSON.stringify(configStore.get()));
	} catch {}
});
const HISTORIA1 = [
	[
		"contaveis",
		"fazer",
		"pequeno",
		"casa",
		"mem"
	],
	[
		"dado",
		"julgar",
		"pequeno",
		"crime",
		"mem"
	],
	[
		"contaveis",
		"fazer",
		"n1",
		"grande",
		"casa",
		"mem"
	],
	[
		"casa",
		"julgar",
		"grande",
		"crime",
		"mem"
	]
];
const HISTORIA2 = [
	[
		"alguem",
		"fazer",
		"grande",
		"crime",
		"mem"
	],
	[
		"casa",
		"julgar",
		"ele",
		"mem"
	],
	[
		"todos",
		"esperar",
		"ele",
		"mem"
	],
	[
		"casa",
		"dizer",
		"verdade",
		"conf"
	]
];
// src/story/c5contador.ts
const HISTORIA3 = [["n4", "n3"], ["n4", "n3"]];
const HISTORIA3_BALAO1 = ["acender", "casa"];
const HISTORIA3_BALAO2 = [
	"alguem",
	"acender",
	"casa"
];
// src/story/c6contador.ts
const HISTORIA4 = [
	[
		"dado",
		"dizer",
		"verdade",
		"mem"
	],
	[
		"dado",
		"esperar",
		"mem"
	],
	[
		"casa",
		"dizer",
		"voce",
		"mem"
	]
];
const HISTORIA4_PAREDE = {
	livro: [
		"ele",
		"pegar",
		"livro",
		"boato"
	],
	casa: [
		"alguem",
		"acender",
		"casa",
		"boato"
	],
	pergunta: [
		"alguem",
		"acender",
		"casa",
		"perg"
	],
	voce: [
		"voce",
		"acender",
		"casa",
		"boato"
	],
	fim: [
		"voce",
		"acender",
		"casa",
		"conf"
	]
};
const HISTORIA5 = [
	[
		"escrivao",
		"escrever",
		"voce",
		"mem"
	],
	[
		"ninguem",
		"vir",
		"mem"
	],
	[
		"alguem",
		"vir",
		"depois",
		"mem"
	]
];
const PAREDE5 = [
	[
		[
			"voce",
			"ver",
			"grande",
			"sala"
		],
		[
			"voce",
			"ler",
			"agora"
		],
		[
			"voce",
			"esperar",
			"alguem"
		],
		[
			"voce",
			"ver",
			"ninguem"
		]
	],
	[
		[
			"voce",
			"colocar",
			"mesa"
		],
		[
			"voce",
			"ver",
			"todos",
			"vir"
		],
		[
			"voce",
			"esperar",
			"sino"
		],
		[
			"voce",
			"fazer",
			"grande",
			"mesa"
		]
	],
	[
		[
			"voce",
			"ler",
			"livro"
		],
		[
			"voce",
			"abrir",
			"pequeno",
			"porta"
		],
		[
			"voce",
			"contar",
			"sala"
		]
	],
	[
		[
			"voce",
			"ver",
			"dentro"
		],
		[
			"voce",
			"dizer",
			"medo"
		],
		[
			"voce",
			"ver",
			"grande",
			"porta"
		]
	],
	[
		[
			"voce",
			"abrir",
			"porta"
		],
		[
			"voce",
			"colocar",
			"livro",
			"dentro"
		],
		[
			"voce",
			"ver",
			"todos",
			"ir"
		],
		[
			"voce",
			"esperar",
			"agora"
		]
	]
];
// src/scene/chalkdraw.ts
const hash = (x, y) => {
	let h = x * 374761393 + y * 668265263 | 0;
	h = Math.imul(h ^ h >>> 13, 1274126177);
	return ((h ^ h >>> 16) >>> 0) / 4294967295;
};
const rnd = (seed) => {
	let s = seed >>> 0 || 1;
	return () => {
		s ^= s << 13;
		s ^= s >>> 17;
		s ^= s << 5;
		return (s >>> 0) / 4294967295;
	};
};
const BAYER = [
	0,
	8,
	2,
	10,
	12,
	4,
	14,
	6,
	3,
	11,
	1,
	9,
	15,
	7,
	13,
	5
];
const bayer = (x, y) => BAYER[(y & 3) * 4 + (x & 3)] / 16;
const chaikin = (pts) => {
	let p = pts;
	for (let k = 0; k < 2; k++) {
		const o = [p[0]];
		for (let i = 0; i < p.length - 1; i++) {
			const [x0, y0] = p[i];
			const [x1, y1] = p[i + 1];
			o.push([x0 * .75 + x1 * .25, y0 * .75 + y1 * .25], [x0 * .25 + x1 * .75, y0 * .25 + y1 * .75]);
		}
		o.push(p[p.length - 1]);
		p = o;
	}
	return p;
};
const glyphV = (cx, cy, g, cells) => {
	const hf = g * 1.65;
	return {
		s: [{ p: [[cx - hf, cy - hf], [cx - hf, cy + hf]] }, { p: [[cx + hf, cy - hf], [cx + hf, cy + hf]] }],
		dots: cells.map((i) => [
			cx + (i % 3 - 1) * g,
			cy + (Math.floor(i / 3) - 1) * g,
			1.1
		])
	};
};
const tongue = (cx, base, h, w) => ({
	p: [
		[cx - w / 2, base],
		[cx - w * .46, base - h * .4],
		[cx - w * .16, base - h * .75],
		[cx + w * .06, base - h],
		[cx + w * .14, base - h * .72],
		[cx + w * .46, base - h * .38],
		[cx + w / 2, base]
	],
	c: true
});
const brazier = (cx, top, w, flame) => {
	const h = w * .3;
	return [
		{ p: [[cx - w / 2 - 1.5, top], [cx + w / 2 + 1.5, top]] },
		{
			p: [
				[cx - w / 2, top],
				[cx - w * .42, top + h * .6],
				[cx - w * .28, top + h],
				[cx + w * .28, top + h],
				[cx + w * .42, top + h * .6],
				[cx + w / 2, top]
			],
			c: true
		},
		{ p: [[cx - w * .08, top + h], [cx - w * .08, top + h * 1.9]] },
		{ p: [[cx + w * .08, top + h], [cx + w * .08, top + h * 1.9]] },
		{ p: [[cx - w * .3, top + h * 2], [cx + w * .3, top + h * 2]] },
		...flame > 0 ? [
			tongue(cx - w * .2, top - 1, flame * .6, w * .26),
			tongue(cx + w * .02, top - 1, flame, w * .3),
			tongue(cx + w * .23, top - 1, flame * .7, w * .24)
		] : []
	];
};
[...brazier(50, 42, 40, 30)], (() => {
	const gr = glyphV(26, 64, 4, [
		0,
		2,
		6,
		8
	]);
	const pe = glyphV(79, 64, 4, [4]);
	return {
		s: [
			...brazier(26, 25, 32, 22),
			...brazier(79, 41, 11, 8),
			...gr.s,
			...pe.s
		],
		dots: [...gr.dots, ...pe.dots]
	};
})();
// src/ui/conto/gente.ts
const G$7 = Math.PI / 180;
const TAU$13 = Math.PI * 2;
const tubo = (ps) => (d) => {
	const n = ps.length;
	const E = [];
	const D = [];
	let a0 = 0;
	let a1 = 0;
	for (let i = 0; i < n; i++) {
		const p = ps[Math.max(0, i - 1)];
		const q = ps[Math.min(n - 1, i + 1)];
		const a = Math.atan2(q[1] - p[1], q[0] - p[0]);
		if (i === 0) a0 = a;
		a1 = a;
		const r = ps[i][2] + d;
		E.push([ps[i][0] - Math.sin(a) * r, ps[i][1] + Math.cos(a) * r]);
		D.push([ps[i][0] + Math.sin(a) * r, ps[i][1] - Math.cos(a) * r]);
	}
	const f = ps[n - 1];
	const c = ps[0];
	const ponta = (x, y, r, a) => [
		1,
		2,
		3,
		4
	].map((k) => [x + Math.cos(a + Math.PI / 2 - k / 5 * Math.PI) * r, y + Math.sin(a + Math.PI / 2 - k / 5 * Math.PI) * r]);
	return [
		...E,
		...ponta(f[0], f[1], f[2] + d, a1),
		...D.reverse(),
		...ponta(c[0], c[1], c[2] + d, a0 + Math.PI)
	];
};
const chapa = (ps, liso = 1) => {
	let q = ps;
	for (let k = 0; k < liso; k++) q = q.flatMap((p, i) => {
		const b = q[(i + 1) % q.length];
		return [[mix(p[0], b[0], .25), mix(p[1], b[1], .25)], [mix(p[0], b[0], .75), mix(p[1], b[1], .75)]];
	});
	let ar = 0;
	for (let i = 0; i < q.length; i++) {
		const b = q[(i + 1) % q.length];
		ar += q[i][0] * b[1] - b[0] * q[i][1];
	}
	const s = ar > 0 ? 1 : -1;
	return (d) => d === 0 ? q : q.map((p, i) => {
		const a = q[(i + q.length - 1) % q.length];
		const b = q[(i + 1) % q.length];
		const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
		return [p[0] + (b[1] - a[1]) / L * d * s, p[1] - (b[0] - a[0]) / L * d * s];
	});
};
const uniao = (fs, o) => {
	const h = o.halo ?? o.e * 1.1;
	const i = [];
	for (const f of fs) i.push({
		f: f(o.e / 2 + h),
		k: 0
	});
	for (const f of fs) i.push({
		f: f(o.e / 2),
		k: .97,
		t: o.tc
	});
	for (const f of fs) i.push({
		f: f(-o.e / 2),
		k: o.k,
		t: o.t
	});
	return i;
};
const dentroDe$1 = (p, q) => {
	let c = false;
	for (let i = 0, j = q.length - 1; i < q.length; j = i++) if (q[i][1] > p[1] !== q[j][1] > p[1] && p[0] < (q[j][0] - q[i][0]) * (p[1] - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]) c = !c;
	return c;
};
const corpoSo = (ps, e, halo, fio = true, eFio = 0) => {
	const i = [];
	for (const p of ps) for (const f of p.fs) i.push({
		f: f(e / 2 + halo),
		k: 0
	});
	for (const p of ps) for (const f of p.fs) i.push({
		f: f(e / 2),
		k: .97
	});
	const antes = [];
	for (const p of ps) {
		const meus = p.fs.map((f) => f(-e / 2));
		for (const f of meus) i.push({
			f,
			k: p.k,
			t: p.t
		});
		if (fio && !p.mudo && antes.length) meus.forEach((f, n) => {
			let l = [];
			const fecha = () => {
				if (l.length > 1) i.push({
					p: l,
					apaga: true,
					fino: eFio < .24,
					e: eFio
				});
				l = [];
			};
			for (let k = 0; k <= f.length; k++) {
				const q = f[k % f.length];
				if (antes.some((a) => dentroDe$1(q, a)) && !meus.some((m, j) => j !== n && dentroDe$1(q, m)) && !(p.nos ?? []).some((c) => (q[0] - c[0]) ** 2 + (q[1] - c[1]) ** 2 < c[2] ** 2)) l.push(q);
				else fecha();
			}
			fecha();
		});
		if (p.dep) i.push(...p.dep);
		antes.push(...meus);
	}
	return i;
};
const di = (a, l) => [Math.sin(a * G$7) * l, Math.cos(a * G$7) * l];
const so = (a, b) => [a[0] + b[0], a[1] + b[1]];
const gira$2 = (q, a) => [q[0] * Math.cos(a * G$7) - q[1] * Math.sin(a * G$7), q[0] * Math.sin(a * G$7) + q[1] * Math.cos(a * G$7)];
const alcanca = (o, alvo, l1, l2, lado) => {
	const dx = alvo[0] - o[0];
	const dy = alvo[1] - o[1];
	const D = cl(Math.hypot(dx, dy), Math.abs(l1 - l2) + .001, l1 + l2 - .001);
	const a = Math.atan2(dx, dy);
	const a1 = a + lado * Math.acos(cl((l1 * l1 + D * D - l2 * l2) / (2 * l1 * D), -1, 1));
	const j = [o[0] + Math.sin(a1) * l1, o[1] + Math.cos(a1) * l1];
	return [a1 / G$7, Math.atan2(o[0] + Math.sin(a) * D - j[0], o[1] + Math.cos(a) * D - j[1]) / G$7];
};
function figura(x, gy, h, p, o = {}, maos) {
	const chao0 = gy;
	if (o.pontas) gy -= .036 * h * o.pontas;
	const kid = !!o.crianca;
	const k = kid ? .88 : 1;
	const c1 = .245 * h * k;
	const c2 = .225 * h * k;
	const l1 = .168 * h * (kid ? .92 : 1);
	const l2 = .15 * h * (kid ? .92 : 1);
	const HR = (kid ? .092 : .073) * h * (o.cabeca ?? 1);
	const E = h > 30 ? .0105 * h : h > 14 ? .36 : .26;
	const perto = h > 13;
	const sd = hash(Math.round(h * 13), Math.round((o.saia ?? 0) * 900) + (o.listras ?? 0) * 7 + (o.cabelo?.length ?? 0) * 31) * 40;
	const T0 = HORA.t + sd;
	const viv = Math.min(1, h / 9);
	const resp = Math.sin(T0 * 1.7) * viv;
	const peso = Math.sin(T0 * .62) * viv;
	p = {
		...p,
		be: [p.be[0] + 1.8 * Math.sin(T0 * 1.1) * viv, p.be[1] + 3.2 * Math.sin(T0 * 1.1 - .7) * viv],
		bd: [p.bd[0] - 1.8 * Math.sin(T0 * 1.05 + 1) * viv, p.bd[1] - 3.2 * Math.sin(T0 * 1.05 + .3) * viv],
		inc: (p.inc ?? 0) + .9 * peso,
		cab: (p.cab ?? 0) + (2.2 * Math.sin(T0 * .83 + 2) + 1.2 * Math.sin(T0 * 1.9)) * viv
	};
	const ri = o.ri ?? 0;
	const pisca = o.semPiscar ? cl(o.chora ?? 0) > .6 : ri > .45 || cl(o.chora ?? 0) > .6 || T0 % 3.9 < .13 || sd > 20 && T0 % 3.9 > .3 && T0 % 3.9 < .42;
	const piscaT = pisca;
	const v = (o.vento ?? 0) + .035 * Math.sin(T0 * 2.3);
	const s = o.saia ?? .06;
	const face = o.rosto;
	const perna = (q, lado) => {
		const a = [lado * .042 * h, 0];
		const j = so(a, di(q[0], c1));
		return [
			a,
			j,
			so(j, di(q[1], c2))
		];
	};
	const L = perna(p.le, -1);
	const D = perna(p.ld, 1);
	const alt = Math.max(L[2][1], D[2][1]) + .026 * h;
	const w = (q) => [x + q[0], gy - alt + q[1]];
	const inc = p.inc ?? 0;
	const tr = .3 * h * (kid ? .92 : 1);
	const fino = o.cabelo === "coque" || o.cabelo === "solto" || o.cabelo === "pano" || o.cabelo === "tranca";
	const lado3 = face === 1 || face === -1 ? .86 : 1;
	const sh = (fino ? .094 : .106) * h * (kid ? .88 : 1) * lado3 * (o.ombros ?? 1);
	const oE = gira$2([-sh, -tr + (.018 - .0035 * resp) * h], inc);
	const oD = gira$2([sh, -tr + (.018 - .0035 * resp) * h], inc);
	const pe = p.cab ?? 0;
	const pesc = gira$2([0, -tr - .005 * h], inc);
	const [hx, hy] = w(so(gira$2([face === 1 || face === -1 ? face * .012 * h : 0, -tr - .034 * h], inc), gira$2([0, -HR * .92], inc + pe)));
	let be = p.be;
	let bd = p.bd;
	if (o.pegaE) be = alcanca(w(oE), o.pegaE, l1, l2 + .03 * h, o.pegaE[2] ?? -1);
	if (o.pegaD) bd = alcanca(w(oD), o.pegaD, l1, l2 + .03 * h, o.pegaD[2] ?? 1);
	else if (o.jarro) bd = alcanca(w(oD), [hx + .07 * h, hy - HR - .055 * h], l1, l2 + .03 * h, 1);
	if (o.cochicha && (face === 1 || face === -1)) {
		const m = [hx + face * HR * 1.5, hy + HR * .85];
		const q = face === 1 ? alcanca(w(oD), m, l1, l2, -1) : alcanca(w(oE), m, l1, l2, 1);
		if (face === 1) bd = [mix(bd[0], q[0], o.cochicha), mix(bd[1], q[1], o.cochicha)];
		else be = [mix(be[0], q[0], o.cochicha), mix(be[1], q[1], o.cochicha)];
	}
	const ps = [];
	const pele = (fs, longe = false, dep, nos) => ps.push({
		fs,
		k: longe ? .66 : .86,
		dep,
		nos
	});
	const kp = o.cheio ?? .5;
	const pes = inc > 2 ? 1 : inc < -2 ? -1 : face === 1 || face === -1 ? face : 0;
	const pernaF = (q, lado) => {
		const [a, j, b] = q.map(w);
		const t = (u, m, n) => [mix(m[0], n[0], u), mix(m[1], n[1], u)];
		const f = Math.atan2(b[0] - j[0], b[1] - j[1]);
		const d = pes || lado;
		const ar = cl((gy - .03 * h - b[1]) / (.06 * h));
		const g = d * 90 * G$7 - (d > 0 ? 1 : -1) * ar * .5 + f * .5 * ar;
		const aberto = pes ? 1 : .62;
		if (o.pontas) return [tubo([
			[...a, .05 * h],
			[...t(.5, a, j), .043 * h],
			[...j, .031 * h],
			[...t(.3, j, b), .034 * h],
			[...t(.72, j, b), .024 * h],
			[...b, .019 * h]
		]), tubo([
			[
				b[0],
				b[1] + .008 * h,
				.0205 * h
			],
			[
				b[0] + lado * .006 * h,
				mix(b[1], chao0, .6),
				.019 * h
			],
			[
				b[0] + lado * mix(.036, .012, o.pontas) * h,
				chao0 - .013 * h,
				.0165 * h
			]
		])];
		const calc = [b[0] - Math.sin(g) * .012 * h, b[1] + .012 * h];
		const ponta = [b[0] + Math.sin(g) * .058 * h * aberto, b[1] + .017 * h + Math.max(-.02 * h, Math.cos(g) * .05 * h) * ar];
		return [tubo([
			[...a, .05 * h],
			[...t(.5, a, j), .043 * h],
			[...j, .031 * h],
			[...t(.3, j, b), .034 * h],
			[...t(.72, j, b), .024 * h],
			[...b, .019 * h]
		]), tubo([
			[...calc, .019 * h],
			[
				mix(calc[0], ponta[0], .5),
				mix(calc[1], ponta[1], .5) - .002 * h,
				.018 * h
			],
			[...ponta, .012 * h]
		])];
	};
	const sandalia = (q) => {
		const b = w(q[2]);
		return h > 24 ? [{
			p: [[b[0] - .022 * h, b[1] - .012 * h], [b[0] + .022 * h, b[1] - .006 * h]],
			apaga: true,
			fino: h < 40,
			e: .006 * h
		}] : [];
	};
	const tras = face === -1 ? L : D;
	const frente = face === -1 ? D : L;
	pele(pernaF(tras, tras === L ? -1 : 1), perto, sandalia(tras));
	pele(pernaF(frente, frente === L ? -1 : 1), false, sandalia(frente));
	const longo = () => {
		if (o.cabelo !== "solto" || !perto) return;
		{
			const c = [
				[-.72, -.5],
				[-.95, .4],
				[-.9 + v * .5, 1.5],
				[-.6 + v * 1.4, 2.5],
				[.2 + v * 1.7, 2.7],
				[.75 + v * 1.1, 2.1],
				[.92 + v * .3, .9],
				[.8, -.4]
			].map(([a, b]) => [hx + a * HR * .92, hy + b * HR]);
			const fl = [];
			for (const m of [
				-.55,
				-.2,
				.2,
				.55
			]) fl.push({
				p: [
					[hx + m * HR, hy],
					[hx + (m * 1.1 + v * .4) * HR, hy + 1.3 * HR],
					[hx + (m * .9 + v * 1.5) * HR, hy + 2.45 * HR]
				],
				c: true,
				fino: true
			});
			ps.push({
				fs: [chapa(c, 2)],
				k: .12,
				t: 0,
				dep: fl,
				mudo: true
			});
		}
	};
	if (face !== 2) longo();
	const bracoP = (o0, q) => {
		const j = so(o0, di(q[0], l1));
		return [
			o0,
			j,
			so(j, di(q[1], l2))
		].map(w);
	};
	const livre = (o0, c, m) => {
		const a = w(o0);
		return [[
			a,
			[c[0], c[1]],
			[m[0], m[1]]
		], [Math.atan2(c[0] - a[0], c[1] - a[1]) / G$7, Math.atan2(m[0] - c[0], m[1] - c[1]) / G$7]];
	};
	let pE = bracoP(oE, be);
	let pD = bracoP(oD, bd);
	if (o.cotE && o.pegaE) [pE, be] = livre(oE, o.cotE, o.pegaE);
	if (o.cotD && o.pegaD) [pD, bd] = livre(oD, o.cotD, o.pegaD);
	const manga = .6;
	const braco = (q, ang, lado, longe) => {
		const ap = lado > 0 ? o.dedoE : o.dedoD;
		const n0 = ps.length;
		const [a, j, b] = q;
		const sua = lado > 0 ? o.maoE : o.maoD;
		const m = (u, c, d) => [mix(c[0], d[0], u), mix(c[1], d[1], u)];
		const u = [Math.sin(ang * G$7), Math.cos(ang * G$7)];
		const n = [u[1] * lado, -u[0] * lado];
		const at = (c, d) => [b[0] + (u[0] * c + n[0] * d) * h, b[1] + (u[1] * c + n[1] * d) * h];
		const mao = sua ? [...sua] : lado > 0 && o.semMaoE ? [] : [ap ? tubo([
			[...b, .0135 * h],
			[...at(.018, 0), .02 * h],
			[...at(.034, -.003), .0205 * h]
		]) : tubo([
			[...b, .0175 * h],
			[...at(.022, 0), .0225 * h],
			[...at(.042, -.002), .02 * h]
		])];
		if (sua || lado > 0 && o.semMaoE) {} else if (ap) {
			if (h > 24) for (const i of [
				-.0165,
				-.007,
				.0025
			]) mao.push(tubo([[...at(.036, i), .0088 * h], [...at(.048, i + .001), .0076 * h]]));
			if (h > 24) mao.push(tubo([
				[...at(.01, .015), .0078 * h],
				[...at(.032, .0215), .0068 * h],
				[...at(.047, .012), .006 * h]
			]));
			const g = h > 24 ? .0084 : .0098;
			mao.push(tubo([
				[...at(.034, .0125), g * 1.12 * h],
				[...at(.064, .0145), g * h],
				[...at(.092, .012), g * .8 * h]
			]));
		} else if (h > 24 && o.aberta) {
			for (const [i, l] of [
				[-1.5, .036],
				[-.5, .044],
				[.5, .042],
				[1.5, .034]
			]) mao.push(tubo([
				[...at(.038, i * .0098), .0066 * h],
				[...at(.038 + l * .6, i * .0165), .0058 * h],
				[...at(.038 + l, i * .021), .005 * h]
			]));
			mao.push(tubo([
				[...at(.012, .016), .0075 * h],
				[...at(.028, .035), .0062 * h],
				[...at(.038, .047), .005 * h]
			]));
		} else if (h > 24) {
			for (const [i, l] of [
				[-1.5, .03],
				[-.5, .036],
				[.5, .034],
				[1.5, .026]
			]) mao.push(tubo([
				[...at(.04, i * .0092), .0066 * h],
				[...at(.04 + l * .6, i * .0094 + .001), .006 * h],
				[...at(.04 + l, i * .0086 + .004), .0046 * h]
			]));
			mao.push(tubo([
				[...at(.012, .016), .0075 * h],
				[...at(.032, .03), .0062 * h],
				[...at(.047, .031), .0048 * h]
			]));
		} else mao.push(tubo([[...at(.04, 0), .019 * h], [...at(.066, .002), .012 * h]]));
		const dd = [];
		if (h > 24 && !sua && !ap && !o.aberta && !(lado > 0 && o.semMaoE)) for (const c of [
			-1,
			0,
			1
		]) dd.push({
			p: [at(.047, c * .0095), at(.064, c * .0092)],
			apaga: true,
			fino: true
		});
		if (h > 24 && ap) for (const c of [-.0118, -.0022]) dd.push({
			p: [at(.036, c), at(.055, c)],
			apaga: true,
			fino: h < 60,
			e: .004 * h
		});
		const bra = ap ? [
			.0285,
			.0265,
			.0215,
			.0205,
			.0125
		] : [
			.027,
			.0265,
			.0225,
			.0245,
			.0155
		];
		pele([
			tubo([
				[...m(.42, a, j), bra[0] * h],
				[...m(.6, a, j), bra[1] * h],
				[...j, bra[2] * h],
				[...m(.28, j, b), bra[3] * h],
				[...b, bra[4] * h]
			]),
			...o.cotovelo ? [(d) => roda(j[0], j[1], .026 * h + d, 12)] : [],
			...mao
		], longe, dd, [[
			a[0],
			a[1],
			.07 * h
		]]);
		const f = m(manga, a, j);
		const dn = [j[1] - a[1], -(j[0] - a[0])].map((c) => c / ((lado > 0 ? o.cotE : o.cotD) ? Math.hypot(j[0] - a[0], j[1] - a[1]) || 1 : l1));
		const lg = .039 * h;
		const mg = [
			[a[0] + dn[0] * .031 * h, a[1] + dn[1] * .031 * h],
			[a[0] - (j[0] - a[0]) * .05, a[1] - (j[1] - a[1]) * .05],
			[a[0] - dn[0] * .031 * h, a[1] - dn[1] * .031 * h],
			[f[0] - dn[0] * lg + v * .01 * h, f[1] - dn[1] * lg],
			[f[0] + v * .014 * h, f[1] + .012 * h],
			[f[0] + dn[0] * lg + v * .01 * h, f[1] + dn[1] * lg]
		];
		const c0 = w([0, -tr * .6]);
		const cd = Math.hypot(c0[0] - a[0], c0[1] - a[1]) || 1;
		const q0 = [
			a[0] + (c0[0] - a[0]) / cd * .04 * h,
			a[1] + (c0[1] - a[1]) / cd * .04 * h,
			.03 * h
		];
		const bar = perto ? [{
			p: [[f[0] - dn[0] * lg * .8 - (j[0] - a[0]) * .09, f[1] - dn[1] * lg * .8 - (j[1] - a[1]) * .09], [f[0] + dn[0] * lg * .8 - (j[0] - a[0]) * .09, f[1] + dn[1] * lg * .8 - (j[1] - a[1]) * .09]],
			apaga: true,
			fino: true
		}, {
			p: [
				m(.3, a, j),
				[mix(a[0], j[0], .42) + dn[0] * .012 * h, mix(a[1], j[1], .42) + dn[1] * .012 * h],
				m(.5, a, j)
			],
			c: true,
			apaga: true,
			fino: true
		}] : [];
		ps.push({
			fs: longe ? [chapa(mg, 1)] : [chapa(mg, 1), tubo([[...m(.2, a, j), .029 * h], q0])],
			k: kp * (longe ? .78 : 1),
			dep: bar,
			nos: [[
				a[0],
				a[1],
				.062 * h
			], [
				q0[0],
				q0[1],
				.045 * h
			]]
		});
		if (o.manta) {
			const n0 = w(gira$2([-lado * .03 * h, -tr - .012 * h], inc));
			const c = [
				[...n0, .03 * h],
				[
					mix(n0[0], a[0], .75),
					mix(n0[1], a[1], .75) - .006 * h,
					.04 * h
				],
				[...m(.2, a, j), .046 * h],
				[...m(.62, a, j), .05 * h]
			];
			const lm = (o.mantaCaida ? .041 : .052) * h;
			const ls = [
				.12,
				.34,
				.56
			].map((q) => ({
				p: [
					m(q, a, j).map((v2, k) => v2 - dn[k] * lm),
					m(q + .05, a, j),
					m(q, a, j).map((v2, k) => v2 + dn[k] * lm)
				],
				c: true,
				apaga: true,
				fino: h < 20,
				e: .015 * h
			}));
			const om = [
				mix(n0[0], a[0], .72),
				mix(n0[1], a[1], .72) + .008 * h,
				.043 * h
			];
			ps.push({
				fs: o.mantaCaida ? [
					tubo([c[0], om]),
					(d) => roda(om[0], om[1], om[2] + d, 16),
					tubo([om, c[3]])
				] : [tubo(c)],
				k: longe ? .7 : .92,
				dep: ls,
				mudo: true
			});
		}
		for (let k = n0; k < ps.length; k++) {
			ps[k].br = true;
			ps[k].la = lado;
		}
	};
	if (maos) {
		const pt = (b, a) => [b[0] + Math.sin(a * G$7) * .036 * h, b[1] + Math.cos(a * G$7) * .036 * h];
		maos.push(pt(pE[2], be[1]), pt(pD[2], bd[1]));
	}
	const alto = (q) => q[2][1] < q[0][1] - .02 * h;
	const trE = face === -1 && !alto(pE);
	const trD = face === 1 && !alto(pD);
	if (trE) braco(pE, be[1], 1, true);
	if (trD) braco(pD, bd[1], -1, true);
	const iPesc = ps.length;
	const npe = w(pesc);
	pele([tubo([
		[
			npe[0],
			npe[1] + .02 * h,
			.03 * h
		],
		[
			mix(npe[0], hx, .45),
			mix(npe[1], hy, .4),
			.0255 * h
		],
		[
			hx,
			hy + HR * .4,
			.026 * h
		]
	])]);
	const lag = v * .1 * h;
	const abre = .078 * h + s * .27 * h;
	const mx = (L[1][0] + D[1][0]) * .25;
	const jb = Math.min(1, s * 5);
	const bE = [Math.min(-abre, (L[1][0] - .05 * h) * jb) + mx + lag, s * h];
	const bD = [Math.max(abre, (D[1][0] + .05 * h) * jb) + mx + lag, s * h];
	const g = (a, b) => gira$2([a * h, b * h], inc);
	const T = tr / h;
	const cin = fino ? .058 : .07;
	const corpo = [
		g(-.03, -T - .016),
		[oE[0] * .62 + g(0, -T - .008)[0] * .38, mix(oE[1], g(0, -T - .012)[1], .55)],
		so(oE, [-.012 * h, -.006 * h]),
		g(-sh / h * .96, -T + .075),
		g(-.082 * (kid ? .9 : 1), -T + .125),
		g(-cin, -T * .34),
		[-.082 * h + mx * .4, 0],
		bE,
		[mix(bE[0], bD[0], .3) + lag * .2, s * h + .016 * h],
		[mix(bE[0], bD[0], .7) + lag * .2, s * h + .012 * h],
		bD,
		[.082 * h + mx * .4, 0],
		g(cin, -T * .34),
		g(.082 * (kid ? .9 : 1), -T + .125),
		g(sh / h * .96, -T + .075),
		so(oD, [.012 * h, -.006 * h]),
		[oD[0] * .62 + g(0, -T - .008)[0] * .38, mix(oD[1], g(0, -T - .012)[1], .55)],
		g(.03, -T - .016)
	].map(w);
	const out = [];
	ps.push({
		fs: [chapa(corpo, perto ? 2 : 1)],
		k: kp,
		dep: out,
		nos: [[
			npe[0],
			npe[1],
			.05 * h
		]]
	});
	const risco = (q, e, c = true) => ({
		p: q.map(w),
		c,
		apaga: true,
		fino: e * h < .24,
		e: e * h
	});
	if (h > 9) {
		const y = -T * .32;
		out.push(risco([
			g(-cin - .004, y),
			g(0, y + .012),
			g(cin + .004, y)
		], .014), ...h > 24 ? [{
			p: [
				g(-cin, y + .001),
				g(0, y + .012),
				g(cin, y + .001)
			].map(w),
			c: true,
			e: .0045 * h
		}] : []);
		for (let i = 1; i <= Math.min(3, o.listras ?? 0); i++) {
			const u = 1 - i * (s > .15 ? .13 : .24);
			const a = [mix(-.082 * h + mx * .4, bE[0], u), s * h * u];
			const b = [mix(.082 * h + mx * .4, bD[0], u), s * h * u];
			const m = [(a[0] + b[0]) / 2 + lag * .2, a[1] + .013 * h];
			if (i === 2 && h > 24) out.push({
				p: Array.from({ length: 15 }, (_, n) => {
					const t = n / 14;
					return [mix(a[0], b[0], t), mix(a[1], b[1], t) + Math.sin(t * Math.PI) * .013 * h + (n % 2 ? .008 : -.008) * h];
				}).map(w),
				apaga: true,
				e: .006 * h
			});
			else out.push(risco([
				a,
				m,
				b
			], .009));
		}
	}
	if (perto) {
		const y = -T * .3 * h;
		const nd = s > .15 ? 5 : 3;
		for (let i = 0; i < nd; i++) {
			const u = (i + .7) / (nd + .4);
			const a = gira$2([mix(-cin, cin, u) * h, y], inc);
			const b = [mix(bE[0], bD[0], u) + lag * .15, s * h * (.72 + .24 * (i * 7 % 3) / 2)];
			out.push(risco([
				a,
				[mix(a[0], b[0], .35) + v * .01 * h, mix(a[1], b[1], .5)],
				b
			], .0058));
		}
		if (h > 24) {
			out.push(risco([
				g(-.07, -T + .085),
				g(-.045, -T * .62),
				g(-.035, -T * .4)
			], .005), risco([
				g(.072, -T + .09),
				g(.05, -T * .6),
				g(.03, -T * .4)
			], .005));
			if (face !== 2) out.push(risco([
				g(-.034, -T - .012),
				g((face ?? 0) * .012, -T + .042),
				g(.034, -T - .012)
			], .009));
			else out.push(risco([
				g(-.036, -T - .006),
				g(0, -T + .01),
				g(.036, -T - .006)
			], .007));
		}
	}
	if (o.manta) {
		const l = face === 1 || face === -1 ? face : 0;
		const ba = -T + .27;
		const vv = v * .1;
		const abas = l ? [[
			[.036 * l, -T - .03],
			[-.05 * l, -T - .022],
			...o.mantaCaida ? [
				[-.078 * l, -T - .006],
				[-.098 * l, -T + .022],
				[-.113 * l, -T + .066]
			] : [[-.112 * l, -T + .03]],
			[-.13 * l + vv * .4, -T + .14],
			[-.142 * l + vv, ba + .02],
			[-.03 * l + vv * .6, ba + .035],
			[.012 * l, -T + .15],
			[.05 * l, -T + .03]
		]] : face === 2 ? [[
			[-.03, -T - .03],
			[-.105, -T - .004],
			[-.14, -T + .06],
			[-.146 + vv * .5, ba],
			[vv * .7, ba + .03],
			[.146 + vv, ba],
			[.14, -T + .06],
			[.105, -T - .004],
			[.03, -T - .03]
		]] : [-1, 1].map((q) => [
			[.026 * q, -T - .03],
			[.1 * q, -T - .006],
			[.135 * q, -T + .06],
			[.138 * q + vv * .6, ba],
			[.062 * q + vv * .6, ba + .02],
			[.05 * q, -T + .12]
		]);
		const li = [];
		for (const a of abas) {
			const xs = a.map((q) => q[0]);
			const [x0, x1] = [Math.min(...xs) - .02, Math.max(...xs) + .02];
			for (const d of [
				.028,
				.055,
				.105,
				.155,
				.205
			]) {
				const p = Array.from({ length: 9 }, (_, k) => [mix(x0, x1, k / 8), ba + .014 - d + .014 * Math.sin(k / 8 * Math.PI)]).filter((q) => dentroDe$1(q, a)).map(([m, n]) => w(g(m, n)));
				if (p.length > 1) li.push({
					p,
					c: true,
					apaga: true,
					fino: h < 20,
					e: (d === .055 ? .01 : .017) * h
				});
			}
			if (perto) for (let k = 0; k <= 8; k++) {
				const q = [mix(x0 + .03, x1 - .03, k / 8), ba + .018];
				li.push({
					p: [w(g(q[0], q[1])), w(g(q[0] + vv * .2, q[1] + .022))],
					fino: true
				});
			}
		}
		ps.push({
			fs: abas.map((a) => chapa(a.map(([m, n]) => w(g(m, n))), 1)),
			k: .92,
			dep: li
		});
	}
	const ro = [];
	const iCab = ps.length;
	const pasmo = o.pasmo ?? 0;
	const ca = pe + inc * .5;
	const at = (a, b) => {
		const q = gira$2([a * HR, b * HR], ca);
		return [hx + q[0], hy + q[1]];
	};
	const P = (q, l = 1) => q.map(([a, b]) => at(a * l, b));
	const cabelo = (q, l = 1) => ps.push({
		fs: [chapa(P(q, l), 1)],
		k: .14,
		t: 0,
		mudo: true,
		dep: fios = []
	});
	let fios = [];
	const S0 = o.sobe ?? 0;
	const fy = (b) => S0 > 0 ? b - .3 * S0 * (1 + .15 * b) : b - .24 * S0 * (1 - .45 * Math.max(0, b));
	const yw = o.yaw === void 0 ? null : Math.abs(o.yaw) < 50 ? 0 : Math.abs(o.yaw) < 128 ? o.yaw > 0 ? 1 : -1 : 2;
	const th = yw === 0 ? o.yaw * G$7 : 0;
	const Ya = th ? (a) => .8 * Math.sin(cl(Math.asin(cl(a / .8, -1, 1)) + th, -Math.PI / 2, Math.PI / 2)) : (a) => a;
	const PF = S0 || th ? (q, l = 1) => P(q.map(([a, b]) => [Ya(a * l), S0 ? fy(b) : b])) : P;
	const PY = th ? (q, l = 1) => P(q.map(([a, b]) => [Ya(a * l), b])) : P;
	const emV = (q) => th ? q.map(([a, b]) => Math.abs(a) > .8 || b < -.9 ? [a, b] : [Ya(a), b]) : q;
	const franja = (q) => S0 ? q.map(([a, b]) => b < -.62 ? [a, b * (1 - .02 * S0)] : [a, Math.max(-.98, b - (S0 > 0 ? .19 : .16) * S0)]) : q;
	const franjaB = (q) => S0 ? q.map(([a, b]) => [a, b > .9 ? b - .03 * S0 : fy(b)]) : q;
	const fio = (q, l = 1, t = 1) => ({
		p: P(q, l),
		c: true,
		fino: true,
		t
	});
	const barba = (q, l, boca) => ro.push({
		f: chapa(P(q, l), 1)(0),
		k: 0
	}, {
		f: chapa(P(q, l), 1)(0),
		k: .14,
		t: 0
	}, ...h > 24 ? [{
		p: P(boca, l),
		c: true,
		e: .06 * HR
	}] : []);
	if (h < 7) ps.push({
		fs: [chapa(P([
			[0, -1.1],
			[.7, -.8],
			[.8, 0],
			[.5, .8],
			[0, 1.05],
			[-.5, .8],
			[-.8, 0],
			[-.7, -.8]
		]), 0)],
		k: .97,
		mudo: true
	});
	else {
		const F = o.vira ?? yw ?? face ?? pes;
		if (F === 0 || F === 2) {
			ps.push({
				fs: (th ? [th > 0 ? -1 : 1].filter(() => Math.abs(th) < .3) : [-1, 1]).map((l) => tubo([[...at(l * .8, -.08 + .2 * S0), HR * .12], [...at(l * .78, .2 + .2 * S0), HR * .09]])),
				k: .8,
				mudo: true
			});
			ps.push({
				fs: [chapa(P([
					[0, -1.02],
					[.5, -.9],
					[.77, -.45],
					[.79, .05],
					[.68, .5],
					[.36, .92],
					[0, 1.03],
					[-.36, .92],
					[-.68, .5],
					[-.79, .05],
					[-.77, -.45],
					[-.5, -.9]
				]), 1)],
				k: .92,
				dep: ro
			});
			if (F === 2) {
				cabelo([
					[0, -1.1],
					[.56, -.98],
					[.86, -.45],
					[.86, .1],
					[.66, .55],
					[.3, .74],
					[0, .68],
					[-.3, .74],
					[-.66, .55],
					[-.86, .1],
					[-.86, -.45],
					[-.56, -.98]
				]);
				if (perto) for (const m of [
					-.62,
					-.36,
					-.12,
					.14,
					.38,
					.62
				]) fios.push(fio([
					[.08 + m * .15, -.8],
					[m * 1.05, -.35],
					[m * 1.02, .2],
					[m * .8, .6 - Math.abs(m) * .2]
				]));
			} else {
				cabelo(emV(franja([
					[0, -1.12],
					[.56, -1],
					[.88, -.5],
					[.87, .12],
					[.74, .1],
					[.66, -.3],
					[.34, -.56],
					[.02, -.46],
					[-.36, -.58],
					[-.68, -.28],
					[-.74, .1],
					[-.87, .12],
					[-.88, -.5],
					[-.56, -1]
				])));
				if (perto) for (const f of [
					[
						[.05, -1.05],
						[.45, -.85],
						[.78, -.3]
					],
					[
						[.05, -1.05],
						[.25, -.8],
						[.52, -.52]
					],
					[
						[0, -1.05],
						[-.4, -.86],
						[-.78, -.3]
					],
					[
						[0, -1.05],
						[-.22, -.8],
						[-.5, -.55]
					]
				]) fios.push(fio(emV(franja(f))));
				if (Math.abs(th) >= .3) {
					const e = -.8 * Math.sign(th) * Math.cos(th);
					ps.push({
						fs: [tubo([[...at(e, -.06 + .2 * S0), HR * .13], [...at(e * .97, .2 + .2 * S0), HR * .09]])],
						k: .84,
						mudo: true,
						dep: [{
							p: P([
								[e, -.08 + .2 * S0],
								[e * .9, .04 + .2 * S0],
								[e * .98, .14 + .2 * S0]
							]),
							c: true,
							apaga: true,
							fino: true
						}]
					});
				}
				if (S0 > .15 && h > 20) {
					const k = cl((S0 - .15) / .5);
					ro.push({
						f: P([
							[-.8, .3],
							[-.6, .55],
							[-.3, 1 - .2 * k],
							[0, 1.03 - .17 * k],
							[.3, 1 - .2 * k],
							[.6, .55],
							[.8, .3],
							[.68, .6],
							[.4, .95],
							[0, 1.06],
							[-.4, .95],
							[-.68, .6]
						]),
						k: .62,
						x: true
					});
				}
				if (o.sobe !== void 0 && S0 <= .15 && h > 60) ro.push({
					p: P([
						[-.66, .56],
						[-.36, .95],
						[0, 1.05],
						[.36, .95],
						[.66, .56]
					]),
					c: true,
					apaga: true,
					fino: true
				});
				if (h > 20) for (const l of [-1, 1]) {
					const pisca = o.pisca1 ? o.pisca1 === l : piscaT;
					const br = pisca ? .1 : 0;
					ro.push({
						p: PF([
							[.17, .02 + br * .6],
							[.3, -.04 + br * 1.4],
							[.43, .03 + br * .4]
						], l),
						c: true,
						apaga: true,
						e: Math.max(.26, .085 * HR)
					});
					if ((o.sobe !== void 0 && h > 60 || o.olhar) && !pisca) ro.push({
						f: chapa(PF([
							[.12, .05],
							[.2, -.07],
							[.38, -.08],
							[.48, .03],
							[.37, .13],
							[.22, .13]
						], l), 1)(0),
						k: 0
					}, {
						f: chapa(PF([
							[.16, .05],
							[.23, -.02],
							[.37, -.03],
							[.44, .04],
							[.36, .1],
							[.23, .1]
						], l), 1)(0),
						k: 1,
						t: 3
					});
					if (h > 34) ro.push({
						f: roda(...at(Ya(l * .3 + .1 * (o.olhar?.[0] ?? 0)), (S0 ? fy(.03) - .045 * S0 : .03) + .07 * (o.olhar?.[1] ?? 0)), HR * (pisca ? .01 : .065), 8),
						k: 0
					}, {
						p: PF(o.serio ? [
							[.11, -.135],
							[.29, -.2],
							[.48, -.155]
						] : [
							[.13, -.17],
							[.3, -.24],
							[.48, -.16]
						], l),
						c: true,
						apaga: true,
						e: (o.serio ? .065 : .05) * HR
					});
				}
				if (o.barba) barba(emV(franjaB([
					[-.82, .02],
					[-.76, .52],
					[-.46, .98],
					[0, 1.17],
					[.46, .98],
					[.76, .52],
					[.82, .02],
					[.66, .2],
					[.5, .42],
					[.22, .4],
					[0, .45],
					[-.22, .4],
					[-.5, .42],
					[-.66, .2]
				])), 1, th ? [
					[Ya(-.18), fy(.62)],
					[Ya(0), fy(.6)],
					[Ya(.18), fy(.62)]
				] : S0 ? [
					[-.18, fy(.62)],
					[0, fy(.6)],
					[.18, fy(.62)]
				] : [
					[-.18, .62],
					[0, .6],
					[.18, .62]
				]);
				if (h > 34) ro.push({
					p: th ? PF([[.03, .08]]).concat(P([[Ya(.05) + .26 * Math.sin(th), fy(.28)], [Ya(-.02), fy(.35)]])) : PF([
						[.03, .08],
						[.09, .3],
						[-.03, .34]
					]),
					c: true,
					apaga: true,
					fino: h < 60,
					e: .035 * HR
				});
				if (h > 14 && pasmo > .2) ro.push({
					f: roda(...at(Ya(0), S0 ? fy(.6) : .6), HR * .17, 12, HR * .24 * pasmo),
					k: 0
				}, ...[-1, 1].map((l) => ({
					p: PF([
						[.13, -.27],
						[.3, -.37],
						[.48, -.25]
					], l),
					c: true,
					apaga: true,
					e: .06 * HR
				})));
				else if (h > 20 && ri > .2) ro.push({
					f: chapa(PY([
						[-.32, .5],
						[0, .56],
						[.32, .5],
						[.2, .5 + .26 * ri],
						[-.2, .5 + .26 * ri]
					]), 1)(0),
					k: 0
				}, ...o.dentes ? [{
					f: PY([
						[-.42, .42],
						[-.2, .52],
						[0, .55],
						[.2, .52],
						[.42, .42],
						[.3, .68],
						[0, .78],
						[-.3, .68]
					]),
					k: 0
				}, {
					f: PY([
						[-.33, .49],
						[0, .6],
						[.33, .49],
						[.24, .63],
						[0, .69],
						[-.24, .63]
					]),
					k: 1,
					t: 3
				}] : []);
				else if (h > 34 && o.serio) ro.push({
					p: PF([
						[-.17, .6],
						[0, .575],
						[.17, .6]
					]),
					c: true,
					apaga: true,
					e: .06 * HR
				});
				else if (h > 34) ro.push({
					p: PF([
						[-.18, .58],
						[0, .61],
						[.18, .57]
					]),
					c: true,
					apaga: true,
					e: .05 * HR
				}, {
					p: PF([[-.08, .72], [.08, .72]]),
					apaga: true,
					fino: true
				});
			}
		} else {
			const l = F;
			ps.push({
				fs: [chapa(P([
					[.12, -1],
					[.52, -.84],
					[.72, -.48],
					[.71, -.16],
					[.76, -.02],
					[.92, .21],
					[.89, .29],
					[.73, .33],
					[.8, .46],
					[.73, .53],
					[.77, .63],
					[.7, .72],
					[.7, .9],
					[.48, 1.02],
					[.12, .84],
					[-.2, .48],
					[-.5, .56],
					[-.78, .22],
					[-.9, -.22],
					[-.78, -.68],
					[-.36, -.98]
				], l), 1)],
				k: .92,
				dep: ro
			});
			cabelo([
				[.6, -.8],
				[.28, -1.06],
				[-.3, -1.1],
				[-.82, -.8],
				[-1.02, -.24],
				[-.9, .32],
				[-.56, .66],
				[-.36, .56],
				[-.32, .12],
				[-.12, -.16],
				[.02, .1],
				[.12, -.3],
				[.44, -.54]
			], l);
			if (perto) {
				for (const f of [
					[
						[.46, -.76],
						[-.2, -.86],
						[-.82, -.3],
						[-.72, .36]
					],
					[
						[.36, -.62],
						[-.2, -.6],
						[-.62, -.05],
						[-.5, .5]
					],
					[
						[.1, -.98],
						[-.55, -.84],
						[-.94, -.2]
					]
				]) fios.push(fio(f, l));
				fios.push({
					f: chapa(P([
						[-.2, -.12],
						[-.02, -.14],
						[.02, .06],
						[-.08, .26],
						[-.18, .16]
					], l), 1)(0),
					k: .84
				}, {
					p: P([
						[-.14, -.04],
						[-.05, 0],
						[-.09, .14]
					], l),
					c: true,
					apaga: true,
					fino: true
				});
			}
			if (o.barba) barba([
				[-.3, .02],
				[-.22, .5],
				[.08, .96],
				[.5, 1.2],
				[.82, 1],
				[.84, .66],
				[.8, .44],
				[.56, .38],
				[.36, .5],
				[.12, .34],
				[-.06, .02]
			], l, [
				[.58, .6],
				[.68, .61],
				[.8, .58]
			]);
			const br = pisca ? .1 : 0;
			if (h > 20) ro.push({
				p: P([
					[.4, 0 + br * .6],
					[.52, -.06 + br * 1.4],
					[.64, .02 + br * .4]
				], l),
				c: true,
				apaga: true,
				e: Math.max(.26, .085 * HR)
			});
			if (h > 34) ro.push({
				f: roda(...at(l * .55, .01), HR * (pisca ? .01 : .06), 8),
				k: 0
			}, {
				p: P([
					[.36, -.18],
					[.54, -.25],
					[.68, -.17]
				], l),
				c: true,
				apaga: true,
				e: .05 * HR
			}, ...ri > .2 || pasmo > .2 ? [] : [{
				p: P([
					[.56, .52],
					[.66, .53],
					[.78, .5]
				], l),
				c: true,
				apaga: true,
				e: .045 * HR
			}], {
				p: P([
					[.74, .32],
					[.68, .27],
					[.72, .2]
				], l),
				c: true,
				apaga: true,
				fino: true
			});
			if (h > 14 && pasmo > .2) ro.push({
				f: chapa(P([
					[.52, .5],
					[.7, .42],
					[.86, .46],
					[.82, .5 + .32 * pasmo],
					[.6, .5 + .3 * pasmo]
				], l), 1)(0),
				k: 0
			}, {
				p: P([
					[.36, -.28],
					[.54, -.37],
					[.7, -.26]
				], l),
				c: true,
				apaga: true,
				e: .06 * HR
			});
			else if (h > 20 && ri > .2) ro.push({
				f: chapa(P([
					[.4, .44],
					[.62, .49],
					[.84, .44],
					[.78, .5 + .2 * ri],
					[.56, .5 + .22 * ri]
				], l), 1)(0),
				k: 0
			});
		}
		if (F === 2) longo();
		const lc = F === 1 || F === -1 ? -F : 0;
		if (o.cabelo === "coque") {
			const c = th ? o.coqueAlto ? at(-.12 * Math.sin(th), -1.3) : at(-.86 * Math.sin(th), mix(-1.24, -.62, Math.abs(Math.sin(th)))) : o.coqueAlto ? at(lc * .12, -1.3) : at(lc * .86, lc ? -.62 : F === 2 ? -.86 : -1.24);
			ps.push({
				fs: [(d) => roda(c[0], c[1], HR * .36 + d, 12, HR * .33 + d)],
				k: .14,
				t: 0,
				mudo: true,
				dep: fios = []
			});
			if (perto) fios.push({
				p: [
					[c[0] - HR * .2, c[1] + HR * .1],
					[c[0], c[1] - HR * .18],
					[c[0] + HR * .2, c[1] + HR * .08]
				],
				c: true,
				fino: true
			});
		}
		if (o.cabelo === "pano") {
			const f = lc ? [
				[.68, -.62],
				[.2, -.72],
				[-.5, -.42],
				[-.98, -.02],
				[-.98, -.3],
				[-.54, -.72],
				[.2, -1],
				[.6, -.84]
			] : [
				[-.82, -.42],
				[0, -.62],
				[.82, -.42],
				[.8, -.68],
				[0, -.92],
				[-.8, -.68]
			];
			ps.push({
				fs: [chapa(P(f, lc ? -lc : 1), 1)],
				k: .72,
				dep: fios = []
			});
			if (perto) {
				const a = at(lc ? lc * .95 : .7, -.15);
				fios.push({
					p: [
						a,
						[a[0] + (lc || 1) * HR * .35 + v * HR * .5, a[1] + HR * .4],
						[a[0] + (lc || 1) * HR * .45 + v * HR * 1.4, a[1] + HR * .85]
					],
					c: true,
					e: HR * .16
				});
			}
		}
		if (o.faixa) {
			const no = at(lc ? lc * .96 : F === 2 ? 0 : .8, lc ? -.1 : F === 2 ? -.26 : -.34);
			const dl = lc || (F === 2 ? .25 : .8);
			const pt = (k) => {
				const b = Math.sin(T0 * 3.1 + k * 1.7) * .12;
				const f2 = F === 2 ? (k - .5) * .5 : 0;
				return [
					[
						no[0],
						no[1],
						HR * .1
					],
					[
						no[0] + (dl * (.2 + k * .2) + v * .2 + b * .4 + f2) * HR,
						no[1] + (.5 - k * .12) * HR,
						HR * .085
					],
					[
						no[0] + (dl * (.24 + k * .42) + v * .7 + b + f2 * 1.8) * HR,
						no[1] + (1.12 - k * .2) * HR,
						HR * .1
					]
				];
			};
			const de1 = h > 60 ? .72 : 1;
			const pp = [0, 1].map((k) => pt(k).map(([a, b, c]) => [
				a,
				b,
				c * de1
			]));
			const pontas = {
				fs: pp.map((q) => tubo(q)),
				k: h > 60 ? .7 : .95,
				...h > 60 ? { dep: pp.flatMap((q) => [{
					p: q.map(([a, b]) => [a, b]),
					c: true,
					apaga: true,
					e: .035 * HR
				}, ...[.72, .86].map((u) => {
					const x = mix(q[1][0], q[2][0], u);
					const y = mix(q[1][1], q[2][1], u);
					return {
						p: [[x - HR * .09, y + HR * .02], [x + HR * .09, y - HR * .02]],
						apaga: true,
						e: .04 * HR
					};
				})]) } : {}
			};
			if (F === 0) ps.splice(Math.max(0, ps.length - 3), 0, pontas);
			const f = lc ? [
				[.76, -.68],
				[.1, -.68],
				[-.55, -.52],
				[-1.02, -.32],
				[-1.02, .04],
				[-.55, -.14],
				[.1, -.3],
				[.76, -.34]
			] : F === 2 ? [
				[-.9, -.44],
				[0, -.5],
				[.9, -.44],
				[.9, -.08],
				[0, -.13],
				[-.9, -.08]
			] : [
				[-.88, -.6],
				[0, -.74],
				[.88, -.6],
				[.86, -.24],
				[0, -.36],
				[-.86, -.24]
			];
			const l1 = lc ? -lc : 1;
			ps.push({
				fs: [chapa(P(f, l1), 0)],
				k: .97,
				dep: fios = []
			});
			if (perto) {
				const n = lc ? 10 : 12;
				const y0 = (u) => lc ? u > .1 ? -.49 : -.49 + (.1 - u) * .32 : F === 2 ? -.29 : -.44 - .1 * (1 - (u / .88) ** 2);
				fios.push({
					p: Array.from({ length: n + 1 }, (_, k) => {
						const u = lc ? -.92 + 1.6 * k / n : -.8 + 1.6 * k / n;
						return at(u * l1, y0(u) + (k % 2 ? .085 : -.085));
					}),
					apaga: true,
					fino: h < 40,
					e: .075 * HR
				});
			}
			if (F !== 0) ps.push(pontas);
		}
	}
	const iFim = ps.length;
	if (!trE) braco(pE, be[1], 1, false);
	if (!trD) braco(pD, bd[1], -1, false);
	if (o.cabelo === "tranca" && h >= 7) {
		const F = face ?? pes;
		const lc = F === 1 || F === -1 ? -F : 0;
		const c = o.yaw !== void 0 && o.rosto === 2 ? at(-.72 * Math.sin(o.yaw * Math.PI / 180), .6) : lc ? at(lc * .7, .3) : F === 2 ? at(0, .6) : o.trancaAtras ? at(.62, .35) : at(.72, .5);
		const n = 12;
		const q = Array.from({ length: 13 }, (_, k) => {
			const u = k / n;
			return [
				c[0] + (lc * (.25 + 1.05 * Math.sin(u * 2.4)) * Math.min(1, u * 5) + (F === 0 ? o.trancaAtras ? .75 : .3 : 0) * Math.sin(u * 2.2) + v * 1.5 * u * u + .1 * Math.sin(T0 * 2.1 - u * 3) * u) * HR,
				c[1] + u * 4.3 * HR,
				HR * (.3 - .11 * u) * (1 + .16 * Math.sin(u * 8 * Math.PI))
			];
		});
		ps.splice(o.trancaAtras ? iCab : ps.length, 0, {
			fs: [tubo(q)],
			k: .16,
			t: 0,
			mudo: true,
			dep: fios = []
		});
		const bt = tubo(q)(0);
		if (perto) {
			fios.push({
				p: [...bt, bt[0]],
				fino: true,
				t: 1
			});
			for (let k = 1; k < n; k++) {
				const s2 = k % 2 ? 1 : -1;
				const r = q[k][2];
				fios.push({
					p: [[q[k][0] - s2 * r * .9, q[k][1] - .1 * HR], [q[k][0] + s2 * r * .8, q[k][1] + .16 * HR]],
					fino: true,
					t: 1
				});
			}
			const f = q[n];
			fios.push({
				p: [[f[0] - .17 * HR, f[1] - .05 * HR], [f[0] + .17 * HR, f[1] - .05 * HR]],
				e: .14 * HR
			}, {
				p: [[f[0], f[1]], [f[0] + v * .2 * HR, f[1] + .35 * HR]],
				e: .12 * HR,
				t: 1
			});
		}
	}
	if (o.jarro) {
		const y = hy - HR * 1.02;
		const j = [
			[-.03, 0],
			[-.07, -.05],
			[-.055, -.1],
			[-.024, -.122],
			[-.04, -.142],
			[.04, -.142],
			[.024, -.122],
			[.055, -.1],
			[.07, -.05],
			[.03, 0]
		].map(([a, b]) => [hx + a * h, y + b * h]);
		const jd = [];
		ps.push({
			fs: [chapa(j, 1)],
			k: .42,
			dep: jd
		});
		if (h > 9) jd.push({
			p: [
				[hx - .062 * h, y - .065 * h],
				[hx, y - .058 * h],
				[hx + .062 * h, y - .065 * h]
			],
			c: true,
			apaga: true,
			fino: h < 24,
			e: .008 * h
		});
		if (h > 24) jd.push({
			p: Array.from({ length: 9 }, (_, n) => [hx + (-.058 + n * .0145) * h, y - (n % 2 ? .088 : .078) * h]),
			apaga: true,
			e: .005 * h
		});
	}
	o.coleta?.({
		ps,
		h,
		E,
		HR,
		cab: [hx, hy],
		ang: ca,
		pesc: npe,
		oE: w(oE),
		oD: w(oD),
		bE: pE,
		bD: pD,
		pE: L.map(w),
		pD: D.map(w),
		quad: w([0, 0]),
		iPesc,
		iCab,
		iFim
	});
	return corpoSo(o.soBracos ? ps.filter((q) => q.br) : ps, E, perto ? E * .9 : .12, perto, .0045 * h);
}
const costas = (x, y, R, o) => {
	const a = (o.cab ?? 0) * G$7;
	const v = o.vento;
	const L = o.crianca ? .86 : o.cabelo === "curto" ? 1.06 : .96;
	const bx = x;
	const by = y + 1.5 * R;
	const at = (p, q) => {
		const m = p * R;
		const n = (q - 1.5) * R;
		return [bx + m * Math.cos(a) - n * Math.sin(a), by + m * Math.sin(a) + n * Math.cos(a)];
	};
	const cp = (p, q) => [x + p * R * L, y + q * R];
	const re = Math.sin(HORA.t * 1.6 + x) * .02;
	const ps = [];
	let out = [];
	const m = [
		cp(-.4, 1.42),
		cp(-.75, 1.72),
		cp(-1.5, 1.98),
		cp(-2.02, 2.3),
		cp(-2.3, 2.95),
		[x + (-2.48 * L + v * .1) * R, y + 4.6 * R],
		[x + (-2.62 * L + v * .3) * R, y + 8 * R],
		[x + (2.52 * L + v * .7) * R, y + 8 * R],
		[x + (2.46 * L + v * .2) * R, y + 4.6 * R],
		cp(2.3, 2.95),
		cp(2.02, 2.3),
		cp(1.5, 1.98),
		cp(.75, 1.72),
		cp(.4, 1.42)
	];
	if (o.pele) ps.push({
		fs: o.pele,
		k: .86,
		mudo: true
	});
	ps.push({
		fs: [chapa(m.map(([p, q]) => [p, q - re * R * 3]), 2), ...o.pano ?? []],
		k: o.cheio ?? .42,
		dep: out,
		mudo: true
	});
	out.push({
		p: [
			cp(0, 2.2),
			cp(.03, 3.4),
			cp(0, 5)
		],
		c: true,
		apaga: true,
		e: .05 * R
	});
	for (const l of [-1, 1]) {
		out.push({
			p: [
				cp(l * 1.35, 2.5),
				cp(l * .95, 3.1),
				cp(l * .72, 3.9)
			],
			c: true,
			apaga: true,
			e: .06 * R
		});
		out.push({
			p: [
				cp(l * 1.78, 3),
				cp(l * 1.72, 4.2),
				[x + (l * 1.8 * L + v * .3) * R, y + 8 * R]
			],
			c: true,
			apaga: true,
			e: .08 * R
		});
		for (const [p, q] of [[.5, 4.4], [1.15, 4]]) out.push({
			p: [
				cp(l * p, q),
				[x + (l * p * 1.08 * L + v * .2) * R, y + (q + 1.6) * R],
				[x + (l * p * 1.2 * L + v * .5 + .1 * Math.sin(o.t * 3 + p * 4)) * R, y + 8 * R]
			],
			c: true,
			apaga: true,
			e: .06 * R
		});
	}
	const cv = (u, q) => cp(u * 1.92, q + .5 * u * u);
	const li = (q, k) => ({
		p: [
			-1,
			-.6,
			-.2,
			.2,
			.6,
			1
		].map((u) => cv(u, q)),
		c: true,
		apaga: true,
		e: k * R
	});
	out.push(li(2.35, .07), li(2.98, .07));
	out.push({
		p: Array.from({ length: 25 }, (_, k) => {
			const u = -.98 + k / 24 * 1.96;
			return cv(u, 2.66 + (k % 2 ? .16 : -.14));
		}),
		apaga: true,
		e: .09 * R
	});
	if (o.bordado > 1) for (let k = -5; k <= 5; k++) {
		const p = cv(k * .18, 3.2);
		out.push({
			f: roda(p[0], p[1], .075 * R, 7),
			k: 0
		});
	}
	const nu = at(0, .7);
	ps.push({
		fs: [tubo([
			[
				x,
				y + 1.75 * R,
				.5 * R
			],
			[
				mix(x, nu[0], .5),
				y + 1.25 * R,
				.4 * R
			],
			[
				nu[0],
				nu[1],
				.4 * R
			]
		])],
		k: .8,
		mudo: true,
		dep: out = []
	});
	out.push({
		f: [
			[nu[0] - .42 * R, nu[1]],
			[nu[0] + .42 * R, nu[1]],
			[nu[0] + .36 * R, nu[1] + .34 * R],
			[nu[0] - .36 * R, nu[1] + .34 * R]
		],
		k: .4,
		x: true
	});
	out.push({
		p: [
			cp(-.62, 1.66),
			cp(0, 1.86),
			cp(.62, 1.66)
		],
		c: true,
		apaga: true,
		e: .1 * R
	}, {
		p: [
			cp(-.66, 1.74),
			cp(0, 1.96),
			cp(.66, 1.74)
		],
		c: true,
		e: .07 * R
	});
	ps.push({
		fs: [-1, 1].map((l) => chapa([
			[.82, -.12],
			[1, -.14],
			[1.03, .1],
			[.93, .36],
			[.8, .3]
		].map(([p, q]) => at(l * p, q)), 1)),
		k: .78,
		mudo: true,
		dep: [-1, 1].map((l) => ({
			p: [
				at(l * .9, -.02),
				at(l * .94, .12),
				at(l * .87, .22)
			],
			c: true,
			apaga: true,
			fino: true
		}))
	});
	const cr = [
		[0, -1.12],
		[.48, -1.02],
		[.83, -.62],
		[.9, -.1],
		[.82, .34],
		[.62, .66],
		[.42, .86],
		[.2, .8],
		[0, .9],
		[-.2, .8],
		[-.42, .86],
		[-.62, .66],
		[-.82, .34],
		[-.9, -.1],
		[-.83, -.62],
		[-.48, -1.02]
	].map(([p, q]) => at(p, q));
	ps.push({
		fs: [chapa(cr, 1)],
		k: .17,
		t: 0,
		mudo: true,
		dep: out = []
	});
	const q = rnd(Math.round(R * 100) + 3);
	const alvo = o.cabelo === "coque" ? [0, -.72] : null;
	for (let k = 0; k < 74; k++) {
		const g = q() * TAU$13;
		const d = Math.sqrt(q());
		const px = Math.cos(g) * d * .78;
		const py = Math.sin(g) * d * .86 - .12;
		let ux = alvo ? alvo[0] - px : px - .12;
		let uy = alvo ? alvo[1] - py : py + .62;
		const n = Math.hypot(ux, uy) || 1;
		ux /= n;
		uy /= n;
		if (!alvo && o.cabelo === "tranca" && py > 0) ux -= px * 1.4;
		const l = .16 + .2 * q();
		const qx = px + ux * l;
		const qy = py + uy * l;
		if (Math.hypot(qx / .84, (qy + .1) / .96) > .98) continue;
		out.push({
			p: [
				at(px, py),
				at((px + qx) / 2 + uy * .03, (py + qy) / 2 - ux * .03),
				at(qx, qy)
			],
			c: true,
			fino: k % 4 !== 0,
			e: .045 * R,
			t: k % 3 ? 1 : 0
		});
	}
	if (o.faixa) {
		const bt = [
			[-.93, -.42],
			[-.5, -.36],
			[0, -.33],
			[.5, -.36],
			[.93, -.42],
			[.92, -.02],
			[.5, .05],
			[0, .08],
			[-.5, .05],
			[-.92, -.02]
		].map(([p, q]) => at(p, q));
		ps.push({
			fs: [chapa(bt, 0)],
			k: .95,
			dep: out = []
		});
		out.push({
			p: Array.from({ length: 15 }, (_, k) => {
				const u = -.86 + k / 14 * 1.72;
				return at(u, -.13 - .07 * u * u + (k % 2 ? .1 : -.1));
			}),
			apaga: true,
			e: .08 * R
		});
		const no = at(.04, -.12);
		const pt = (k) => {
			const b = .14 * Math.sin(o.t * 3.3 + k * 1.6);
			return [
				[
					no[0],
					no[1],
					.12 * R
				],
				[
					no[0] + ((k - .4) * .55 + v * .3 + b * .4) * R,
					no[1] + .6 * R,
					.13 * R
				],
				[
					no[0] + ((k - .4) * .85 + v * 1.1 + b) * R,
					no[1] + (1.35 + .25 * k) * R,
					.15 * R
				]
			];
		};
		const pp = [0, 1].map((k) => pt(k).map(([a, b, c]) => [
			a,
			b,
			c * .8
		]));
		ps.push({
			fs: [...pp.map((q) => tubo(q)), (d) => roda(no[0], no[1], .17 * R + d, 10)],
			k: .72,
			dep: pp.flatMap((q) => [{
				p: q.map(([a, b]) => [a, b]),
				c: true,
				apaga: true,
				e: .045 * R
			}, ...[.66, .84].map((u) => {
				const a = mix(q[1][0], q[2][0], u);
				const b = mix(q[1][1], q[2][1], u);
				return {
					p: [[a - .12 * R, b + .03 * R], [a + .12 * R, b - .03 * R]],
					apaga: true,
					e: .05 * R
				};
			})])
		});
	}
	if (o.cabelo === "coque") {
		const c = at(0, -.86);
		ps.push({
			fs: [(d) => roda(c[0], c[1], .42 * R + d, 16, .38 * R + d)],
			k: .2,
			t: 0,
			dep: out = []
		});
		out.push({
			p: roda(c[0], c[1], .4 * R, 18, .36 * R),
			fino: true,
			t: 1
		});
		for (const g of [
			.2,
			1.4,
			2.7,
			4.1,
			5.3
		]) out.push({
			p: [
				0,
				1,
				2,
				3
			].map((n) => [c[0] + Math.cos(g + n * .5) * (.34 - n * .075) * R, c[1] + Math.sin(g + n * .5) * (.3 - n * .07) * R]),
			c: true,
			fino: true
		});
	}
	if (o.cabelo === "tranca") {
		const p = [];
		for (let u = 0; u <= 1.001; u += .05) p.push([...at(0, .7).map((c, n) => c + (n ? 2.5 * u * R : (v * 1 * u * u + .08 * Math.sin(o.t * 4 - u * 4) * u) * R)), (.24 - .1 * u) * (1 + .16 * Math.sin(u * 10 * Math.PI)) * R]);
		ps.push({
			fs: [tubo(p)],
			k: .17,
			t: 0,
			mudo: true,
			dep: out = []
		});
		const bt = tubo(p)(0);
		out.push({
			p: [...bt, bt[0]],
			fino: true,
			t: 1
		});
		for (let k = 0; k < p.length - 2; k += 2) {
			const l = k % 4 ? 1 : -1;
			const r = p[k][2];
			out.push({
				p: [
					[p[k][0] - l * r * .9, p[k][1]],
					[p[k][0], p[k][1] + .16 * R],
					[p[k + 1][0] + l * r * .7, p[k + 1][1]]
				],
				c: true,
				fino: true,
				t: 1
			});
		}
		const f = p[p.length - 1];
		out.push({
			p: [[f[0] - .13 * R, f[1] - .06 * R], [f[0] + .13 * R, f[1] - .06 * R]],
			e: .1 * R
		}, ...[
			-1,
			0,
			1
		].map((n) => ({
			p: [[f[0], f[1]], [f[0] + (n * .12 + v * .15) * R, f[1] + .34 * R]],
			fino: n !== 0,
			e: .06 * R
		})));
	}
	return corpoSo(ps, .085 * R, .09 * R, false);
};
// src/ui/conto/vivo.ts
let GRAO = null;
let GRAOS = [];
const grao = (W, H) => {
	if (GRAO && GRAO.W === W && GRAO.H === H) return GRAO;
	const ja = GRAOS.find((q) => q.W === W && q.H === H);
	if (ja) return GRAO = ja;
	const n = W * H;
	const G = {
		W,
		H,
		tr: new Int8Array(n),
		ch: new Int8Array(n),
		li: new Float32Array(n),
		ld: new Float32Array(n),
		po: new Uint8Array(n)
	};
	for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) {
		const h = hash(x * 7 + 3, y * 13 + 1);
		G.tr[i] = h < .14 ? -9 : h < .3 ? 0 : h < .55 ? 1 : h < .88 ? 2 : 3;
		const h1 = hash(x * 3 + 1, y * 5 + 2);
		G.ch[i] = h1 < .3 ? 0 : h1 < .7 ? 1 : 2;
		G.li[i] = bayer(x, y) * .6 + h1 * .4;
		G.ld[i] = bayer(x, y) * .8 + h1 * .2;
		const h2 = hash(x * 31, y * 17);
		G.po[i] = h2 < .0125 ? 1 : h2 < .05 ? 2 : 0;
	}
	return GRAO = G;
};
const DEG = [
	[0, -2],
	[.24, 4],
	[.45, 5],
	[.7, 0],
	[.82, 1],
	[.92, 2],
	[1.02, 3],
	[1.14, 9]
];
const NADA$3 = -9;
let FOLHA$1 = null;
const onda1 = (x, larg, s) => {
	const a = Math.floor(x / larg);
	const u = x / larg - a;
	const w = u * u * (3 - 2 * u);
	return hash(a * 13 + s, s * 7 + 1) * (1 - w) + hash((a + 1) * 13 + s, s * 7 + 1) * w;
};
const DESBOTA = [
	-2,
	4,
	5,
	0,
	1,
	2,
	3,
	9
];
function escorre$1(fundo, f, W, H, u) {
	const { ld } = grao(W, H);
	const e = H / 360;
	for (let x = 0; x < W; x++) {
		let topo = 0;
		while (topo < H && f[topo * W + x] === NADA$3) topo++;
		const X = x / e;
		const largo = onda1(X, 26, 3);
		const medio = onda1(X, 9, 11);
		const fio = onda1(X, 2.6, 29);
		const m = .5 * largo + .33 * medio + .17 * fio;
		const b = u - .55 * (1 - m) - .1 * (1 - medio);
		const est = b <= 0 ? 0 : (.04 * b + .2 * b * b) * (.62 + .7 * m * m);
		const some = topo + H * (-.3 + .07 * medio + .05 * fio + Math.max(0, u - .1 - .35 * (1 - m)) ** 1.35 * (.36 + .2 * m));
		const lado = Math.min(5, est * 3.2) * e;
		for (let y = 0; y < H; y++) {
			const q = y * W + x;
			const h = (y - topo) / H;
			const src = topo + h * H / (1 + est * (.35 + 1.1 * Math.max(0, h)));
			const sx = Math.round(x + lado * Math.sin(y / e * .045 + largo * 9) * (medio - .5));
			if (src < 0 || sx < 0 || sx >= W) continue;
			const v = f[Math.floor(src) * W + sx];
			if (v === NADA$3) continue;
			const d = (y - some) / (H * (.34 + .16 * fio));
			const p = Math.min(1, Math.max(0, d)) * (1 - .4 * Math.max(0, Math.min(1, (u - .3) / 1.8)));
			if (p >= .995) {
				fundo[q] = v;
				continue;
			}
			if (v === -2) {
				if (ld[q] < p * 1.05) fundo[q] = -2;
				continue;
			}
			const g = DESBOTA.indexOf(v);
			const n = (g < 0 ? 3 : g) * p + ld[q] - .5;
			const t = DESBOTA[Math.max(0, Math.min(7, Math.round(n)))];
			if (t === -2 ? ld[q] < p * .8 : true) fundo[q] = t;
		}
		if (b > .12 && b < 2.1 && fio > .8 && x % 3 === 0) {
			const y0 = topo + H * (.1 + .9 * ((b * (.34 + .5 * m) + medio * .6) % 1));
			for (let k = -9; k <= 1; k++) {
				const y = Math.round(y0 + k * e * 1.6);
				if (y < 0 || y >= H) continue;
				const q = y * W + x;
				if (f[q] !== NADA$3 || k > -4) fundo[q] = k > -2 ? 9 : k > -5 ? 2 : 5;
			}
		}
	}
}
function pintaVivo(tone, W, H, cena, q, passo, vazio = -2) {
	const { bx, by, sc } = q;
	tone.fill(vazio);
	const X0 = q.cheia ? 0 : Math.max(0, Math.round(bx + 3.8 * sc));
	const X1 = q.cheia ? W : Math.min(W, Math.round(bx + 116.2 * sc));
	const Y0 = q.cheia ? 0 : Math.max(0, Math.round(by + 3.3 * sc));
	const Y1 = q.cheia ? H : Math.min(H, Math.round(by + 46.7 * sc));
	const { tr, ch, li, ld, po } = grao(W, H);
	let gi = 0;
	const fundo = tone;
	for (const gr of cena.g) {
		gi++;
		const la = (gr.lava ?? 0) > 0;
		if (la) {
			if (!FOLHA$1 || FOLHA$1.length !== W * H) FOLHA$1 = new Int8Array(W * H);
			FOLHA$1.fill(NADA$3);
		}
		tone = la ? FOLHA$1 : fundo;
		const fv = gr.ferve ?? 1;
		const r = rnd(gi * 7919 + (fv ? Math.floor(passo / fv) % 4 : 0) * 104729 + 17);
		const J = gr.treme ?? .16;
		const E = gr.esc;
		const px = (x, y, j) => {
			if (E) {
				x = E[1] + (x - E[1]) * E[0];
				y = E[2] + (y - E[2]) * E[0];
			}
			return [bx + (x + (gr.dx ?? 0) + (r() - .5) * j) * sc, by + (y + (gr.dy ?? 0) + (r() - .5) * j) * sc];
		};
		const tom = (k, t) => {
			const m = t ?? gr.t;
			return m === void 0 ? k : m > 3 || m === -1 ? m : Math.min(k, m);
		};
		const poe = (x, y, v) => {
			if (x < X0 || y < Y0 || x >= X1 || y >= Y1) return;
			tone[y * W + x] = v;
		};
		for (let ii = 0; ii < gr.i.length; ii++) {
			const it = gr.i[ii];
			if ("f" in it) {
				const nx = gr.i[ii + 1];
				if (it.k === 0 && nx && "f" in nx && nx.f === it.f && nx.k > 0 && !nx.v && !nx.x) continue;
				const pts = it.f.map(([x, y]) => px(x, y, 0));
				const TF = [
					tom(0, it.t),
					tom(1, it.t),
					tom(2, it.t)
				];
				let a = 1e9;
				let b = -1e9;
				let c = 1e9;
				let d = -1e9;
				for (const p of pts) {
					a = Math.min(a, p[1]);
					b = Math.max(b, p[1]);
					c = Math.min(c, p[0]);
					d = Math.max(d, p[0]);
				}
				if (d < X0 - 1 || c > X1 + 1) continue;
				for (let y = Math.max(Y0, Math.floor(a)); y <= Math.min(Y1 - 1, Math.ceil(b)); y++) {
					const xs = [];
					const yy = y + .5;
					for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
						const [xi, yi] = pts[i];
						const [xj, yj] = pts[j];
						if (yi > yy !== yj > yy) xs.push(xi + (yy - yi) / (yj - yi) * (xj - xi));
					}
					if (xs.length !== 2) xs.sort((m, n) => m - n);
					else if (xs[0] > xs[1]) [xs[0], xs[1]] = [xs[1], xs[0]];
					for (let i = 0; i + 1 < xs.length; i += 2) {
						const x0 = Math.max(X0, Math.round(xs[i]));
						const f = Math.min(X1, Math.round(xs[i + 1])) + y * W;
						const k = it.k;
						let j = y * W + x0;
						if (it.x) {
							for (; j < f; j++) if (li[j] < k) tone[j] = -2;
						} else if (it.v) {
							if (k > 0) {
								for (; j < f; j++) if (li[j] < k) tone[j] = TF[ch[j]];
							}
						} else if (k > 0) for (; j < f; j++) tone[j] = li[j] < k ? TF[ch[j]] : -2;
						else if (f > j) tone.fill(-2, j, f);
					}
				}
				continue;
			}
			if ("rel" in it) {
				const R = it.rel;
				const e = E ? E[0] : 1;
				const [ax, ay] = px(R.x, R.y, 0);
				const m = R.r / (sc * e);
				const TF = [
					tom(0, it.t),
					tom(1, it.t),
					tom(2, it.t)
				];
				for (let y = Math.max(Y0, Math.floor(ay)); y < Math.min(Y1, ay + R.H / m); y++) {
					const v = Math.floor((y + .5 - ay) * m);
					if (v < 0 || v >= R.H) continue;
					for (let x = Math.max(X0, Math.floor(ax)); x < Math.min(X1, ax + R.W / m); x++) {
						const u = Math.floor((x + .5 - ax) * m);
						if (u < 0 || u >= R.W) continue;
						const q = v * R.W + u;
						const k = R.k[q];
						if (k < 0) continue;
						const j = y * W + x;
						if (it.gr) {
							tone[j] = li[j] < k * .97 ? TF[ch[j]] : -2;
							continue;
						}
						const g = tr[j] === -9 && li[j] > .8 ? k - .22 : k;
						let a = 0;
						while (a < DEG.length - 2 && g > DEG[a + 1][0]) a++;
						const m2 = (g - DEG[a][0]) / (DEG[a + 1][0] - DEG[a][0]);
						const v2 = DEG[ld[j] < m2 ? a + 1 : a][1];
						tone[j] = v2 >= 0 && v2 < 4 && it.t !== void 0 ? TF[ch[j]] : v2;
					}
				}
				continue;
			}
			if ("dot" in it) {
				const [cx, cy] = px(it.dot[0], it.dot[1], 0);
				const R = Math.max(.7, it.dot[2] * (E ? E[0] : 1) * sc);
				for (let yy = Math.floor(cy - R); yy <= Math.ceil(cy + R); yy++) for (let xx = Math.floor(cx - R); xx <= Math.ceil(cx + R); xx++) if ((xx - cx) ** 2 + (yy - cy) ** 2 <= R * R + .35 && hash(xx * 5 + 1, yy * 9 + 2) > .06) poe(xx, yy, tom(2, it.t));
				continue;
			}
			const j = it.reto ? 0 : J;
			let pts = it.p.map(([x, y]) => px(x, y, j));
			if (it.c && pts.length > 2) pts = chaikin(pts);
			const size = it.fino ? 1 : it.e ? Math.max(1, Math.round(it.e * (E ? E[0] : 1) * sc)) : 2;
			const TT = it.apaga ? [
				-2,
				-2,
				-2,
				-2
			] : [
				tom(0, it.t),
				tom(1, it.t),
				tom(2, it.t),
				tom(3, it.t)
			];
			const TP = it.apaga ? -9 : tom(-1, it.t);
			let L = 0;
			for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
			let acc = 0;
			const st = size > 4 ? 1 : .5;
			let ax = -1e9;
			let ay = 0;
			let as = 0;
			for (let i = 1; i < pts.length; i++) {
				const [x0, y0] = pts[i - 1];
				const [x1, y1] = pts[i];
				const l = Math.hypot(x1 - x0, y1 - y0);
				let u0 = 0;
				let u1 = 1;
				for (const [a, b, lo, hi] of [[
					x0,
					x1,
					X0 - size - 1,
					X1 + size
				], [
					y0,
					y1,
					Y0 - size - 1,
					Y1 + size
				]]) {
					if (Math.abs(b - a) < 1e-9) {
						if (a < lo || a > hi) u1 = -1;
						continue;
					}
					const p = (lo - a) / (b - a);
					const q = (hi - a) / (b - a);
					u0 = Math.max(u0, Math.min(p, q));
					u1 = Math.min(u1, Math.max(p, q));
				}
				if (u1 < u0) {
					acc += l;
					continue;
				}
				for (let d = Math.ceil(u0 * l / st) * st; d <= u1 * l + 1e-6; d += st) {
					const u = d / (l || 1);
					const f = (acc + d) / (L || 1);
					const s = size > 1 && size < 4 && (f < .05 || f > .95) ? size - 1 : size;
					const xa = Math.round(x0 + (x1 - x0) * u - s / 2);
					const ya = Math.round(y0 + (y1 - y0) * u - s / 2);
					if (xa === ax && ya === ay && s === as) continue;
					ax = xa;
					ay = ya;
					as = s;
					for (let yy = Math.max(Y0, ya); yy < ya + s && yy < Y1; yy++) for (let xx = Math.max(X0, xa); xx < xa + s && xx < X1; xx++) {
						const j = yy * W + xx;
						const k = tr[j];
						if (k > -9) tone[j] = TT[k];
					}
					if (TP > -9 && xa >= X0 + 2 && ya >= Y0 + 1 && xa < X1 - s - 2 && ya < Y1 - s - 1 && po[ya * W + xa]) tone[(po[ya * W + xa] === 1 ? ya + s : ya - 1) * W + xa + s + 1] = TP;
				}
				acc += l;
			}
		}
		for (const it of gr.nev ?? []) {
			const P = 4;
			const nw = Math.ceil((X1 - X0) / P) + 1;
			const nh = Math.ceil((Y1 - Y0) / P) + 1;
			const A = new Float32Array(nw * nh);
			const B = new Float32Array(nw * nh);
			for (let b = 0; b < nh; b++) for (let a = 0; a < nw; a++) {
				const [m, n] = it.nev((X0 + a * P - bx) / sc - (gr.dx ?? 0), (Y0 + b * P - by) / sc - (gr.dy ?? 0));
				A[b * nw + a] = m;
				B[b * nw + a] = n;
			}
			const TF = [
				tom(0, it.t),
				tom(1, it.t),
				tom(2, it.t)
			];
			for (let y = Y0; y < Y1; y++) {
				const b = Math.floor((y - Y0) / P) * nw;
				const v = (y - Y0) % P / P;
				for (let a = 0; a < nw - 1; a++) {
					const q = b + a;
					const c0 = A[q] * (1 - v) + A[q + nw] * v;
					const c1 = A[q + 1] * (1 - v) + A[q + nw + 1] * v;
					if (c0 <= 0 && c1 <= 0) continue;
					const g0 = B[q] * (1 - v) + B[q + nw] * v;
					const g1 = B[q + 1] * (1 - v) + B[q + nw + 1] * v;
					for (let k = 0, j = y * W + X0 + a * P; k < P && X0 + a * P + k < X1; k++, j++) {
						const u = k / P;
						if (ld[j] < c0 + (c1 - c0) * u) tone[j] = ld[j] * .94 + .06 * li[j] < g0 + (g1 - g0) * u ? TF[ch[j]] : -2;
					}
				}
			}
		}
		if (gr.pix) {
			const Q = {
				bx,
				by,
				sc,
				W,
				H
			};
			const F = gr.pix.folha?.(Q);
			if (F) {
				for (let y = Y0; y < Y1; y++) for (let j = y * W + X0, f = y * W + X1; j < f; j++) if (F[j] !== NADA$3) tone[j] = F[j];
			} else for (let y = Y0; y < Y1; y++) for (let x = X0; x < X1; x++) {
				const v = gr.pix(x, y, Q);
				if (v !== NADA$3) tone[y * W + x] = v;
			}
		}
		if (la) escorre$1(fundo, FOLHA$1, W, H, gr.lava);
	}
}
const FOLHAS = /* @__PURE__ */ new Map();
const congela = (chave, g) => {
	let D = null;
	return (X, Y, Q) => {
		if (!D) {
			let f = FOLHAS.get(chave);
			if (!f || f.W !== Q.W || f.H !== Q.H) {
				f = {
					W: Q.W,
					H: Q.H,
					D: new Int8Array(Q.W * Q.H)
				};
				pintaVivo(f.D, Q.W, Q.H, { g: g() }, {
					bx: Q.bx,
					by: Q.by,
					sc: Q.sc,
					cheia: true
				}, 0, NADA$3);
				FOLHAS.set(chave, f);
			}
			D = f.D;
		}
		return D[Y * Q.W + X];
	};
};
const CAMADAS$1 = /* @__PURE__ */ new Map();
const camada = (chave, n, g) => {
	let D = null;
	const pix = (X, Y, Q) => {
		if (!D) {
			let f = CAMADAS$1.get(chave);
			if (!f || f.n !== n || f.W !== Q.W || f.H !== Q.H) {
				f = {
					n,
					W: Q.W,
					H: Q.H,
					D: f && f.W === Q.W && f.H === Q.H ? f.D : new Int8Array(Q.W * Q.H)
				};
				pintaVivo(f.D, Q.W, Q.H, { g: g() }, {
					bx: Q.bx,
					by: Q.by,
					sc: Q.sc,
					cheia: true
				}, n, NADA$3);
				CAMADAS$1.set(chave, f);
			}
			D = f.D;
		}
		return D[Y * Q.W + X];
	};
	pix.folha = (Q) => (pix(0, 0, Q), D);
	return pix;
};
const HORA = { t: 0 };
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const mix = (a, b, u) => a + (b - a) * u;
const suave = (u) => (u = cl(u), u * u * (3 - 2 * u));
const de = (t, a, b) => suave((t - a) / (b - a));
const salta = (t, a, b) => {
	const u = cl((t - a) / (b - a));
	return u <= 0 ? 0 : u >= 1 ? 1 : 1 + 2.4 * (u - 1) ** 3 + 1.4 * (u - 1) ** 2;
};
const roda = (cx, cy, r, n = 14, ry = r) => Array.from({ length: n + 1 }, (_, i) => [cx + Math.sin(i / n * Math.PI * 2) * r, cy - Math.cos(i / n * Math.PI * 2) * ry]);
const EM_PE = {
	le: [-6, -3],
	ld: [6, 3],
	be: [-14, -6],
	bd: [14, 6]
};
const mistura = (a, b, u) => {
	const d = (p, q) => [mix(p[0], q[0], u), mix(p[1], q[1], u)];
	return {
		le: d(a.le, b.le),
		ld: d(a.ld, b.ld),
		be: d(a.be, b.be),
		bd: d(a.bd, b.bd),
		inc: mix(a.inc ?? 0, b.inc ?? 0, u),
		cab: mix(a.cab ?? 0, b.cab ?? 0, u)
	};
};
const andando = (f, dir, corre = 0) => {
	const A = mix(24, 44, corre);
	const perna = (ph) => {
		const c = A * Math.sin(ph);
		return [dir * c, dir * (c - mix(34, 78, corre) * Math.max(0, Math.cos(ph)) - 4)];
	};
	const braco = (ph) => {
		const c = -A * .85 * Math.sin(ph);
		return [dir * c, dir * (c + mix(14, 70, corre))];
	};
	return {
		le: perna(f),
		ld: perna(f + Math.PI),
		be: braco(f),
		bd: braco(f + Math.PI),
		inc: dir * mix(3, 15, corre),
		cab: 0
	};
};
// src/ui/conto/pecasvivas.ts
const TAU$12 = Math.PI * 2;
const G$6 = Math.PI / 180;
const vez$1 = (m, v) => [
	0,
	1,
	2
].map((r) => m[0][r] * v[0] + m[1][r] * v[1] + m[2][r] * v[2]);
const junta$1 = (a, b) => [
	vez$1(a, b[0]),
	vez$1(a, b[1]),
	vez$1(a, b[2])
];
const gx = (g) => [
	[
		1,
		0,
		0
	],
	[
		0,
		Math.cos(g * G$6),
		Math.sin(g * G$6)
	],
	[
		0,
		-Math.sin(g * G$6),
		Math.cos(g * G$6)
	]
];
const gy = (g) => [
	[
		Math.cos(g * G$6),
		0,
		-Math.sin(g * G$6)
	],
	[
		0,
		1,
		0
	],
	[
		Math.sin(g * G$6),
		0,
		Math.cos(g * G$6)
	]
];
const gz = (g) => [
	[
		Math.cos(g * G$6),
		Math.sin(g * G$6),
		0
	],
	[
		-Math.sin(g * G$6),
		Math.cos(g * G$6),
		0
	],
	[
		0,
		0,
		1
	]
];
const PINTAS = {
	1: [[0, 0]],
	2: [[-.46, .46], [.46, -.46]],
	3: [
		[-.5, .5],
		[0, 0],
		[.5, -.5]
	],
	4: [
		[-.48, .48],
		[.48, .48],
		[-.48, -.48],
		[.48, -.48]
	],
	5: [
		[-.5, .5],
		[.5, .5],
		[0, 0],
		[-.5, -.5],
		[.5, -.5]
	]
};
const LADOS$1 = [
	{
		n: 1,
		o: [
			0,
			1,
			0
		],
		u: [
			1,
			0,
			0
		],
		v: [
			0,
			0,
			-1
		]
	},
	{
		n: 6,
		o: [
			0,
			-1,
			0
		],
		u: [
			1,
			0,
			0
		],
		v: [
			0,
			0,
			1
		]
	},
	{
		n: 2,
		o: [
			0,
			0,
			1
		],
		u: [
			1,
			0,
			0
		],
		v: [
			0,
			1,
			0
		]
	},
	{
		n: 5,
		o: [
			0,
			0,
			-1
		],
		u: [
			-1,
			0,
			0
		],
		v: [
			0,
			1,
			0
		]
	},
	{
		n: 3,
		o: [
			1,
			0,
			0
		],
		u: [
			0,
			0,
			-1
		],
		v: [
			0,
			1,
			0
		]
	},
	{
		n: 4,
		o: [
			-1,
			0,
			0
		],
		u: [
			0,
			0,
			1
		],
		v: [
			0,
			1,
			0
		]
	}
];
const giro$1 = (tomba, gira, rola = 0) => junta$1(gx(tomba), junta$1(gz(rola), gy(gira)));
function dado(x, y, s, m, o = {}) {
	const out = [];
	const at = (p) => {
		const q = vez$1(m, p);
		const f = 1 / (1 - q[2] * .09);
		return [x + q[0] * s * f, y - q[1] * s * f];
	};
	const e = o.e ?? Math.max(.35, s * .085);
	for (const l of LADOS$1) {
		const n = vez$1(m, l.o);
		if (n[2] < .03) continue;
		const p = (a, b) => at([
			0,
			1,
			2
		].map((k) => l.o[k] + l.u[k] * a + l.v[k] * b));
		const r = .86;
		const face = [
			p(-.86, -1),
			p(r, -1),
			p(1, -.86),
			p(1, r),
			p(r, 1),
			p(-.86, 1),
			p(-1, r),
			p(-1, -.86)
		];
		const luz = Math.max(0, Math.min(1, .42 + .5 * n[1] - .28 * n[0]));
		out.push({
			f: face,
			k: 0
		}, {
			f: face,
			k: (o.fr ?? 1) * (.2 + .72 * luz)
		});
		out.push({
			p: [...face, face[0]],
			e
		});
		for (const [a, b] of PINTAS[l.n] ?? []) {
			const R = l.n === 1 ? .3 : .19;
			const c = [];
			for (let k = 0; k <= 14; k++) c.push(p(a + Math.cos(k / 14 * TAU$12) * R, b + Math.sin(k / 14 * TAU$12) * R));
			out.push({
				f: c,
				k: 0
			}, {
				p: c,
				fino: true,
				t: 0
			});
			if (s > 6) {
				const d = [];
				for (let k = 0; k <= 8; k++) d.push(p(a + Math.cos(Math.PI * (1.1 + k / 8 * .8)) * R * .72, b + Math.sin(Math.PI * (1.1 + k / 8 * .8)) * R * .72));
				out.push({
					p: d,
					fino: true,
					t: 4
				});
			}
		}
		if (s > 9) {
			const q = rnd(l.n * 91);
			for (let k = 0; k < 7; k++) {
				const a = (q() - .5) * 1.7;
				const b = (q() - .5) * 1.7;
				out.push({
					p: [p(a, b), p(a + (q() - .5) * .3, b + (q() - .5) * .3)],
					fino: true,
					t: 4
				});
			}
		}
	}
	return out;
}
function cabra(x, y, h, d, t, puxa = 0, anda = 0) {
	const X = (a) => x + a * d * h + puxa * h * .12;
	const Y = (b) => y - b * h;
	const i = [];
	const per = (a, f) => {
		const s = anda * .26 * Math.sin(t * 9 + f) - puxa * d * .14;
		const l = anda * Math.max(0, Math.cos(t * 9 + f)) * .12;
		i.push({
			p: [
				[X(a), Y(.5)],
				[X(a + s * .4 + .03), Y(.27)],
				[x + (a + s) * d * h, Y(l)]
			],
			e: h * .1
		}, {
			p: [[x + (a + s - .03) * d * h, Y(l)], [x + (a + s + .06) * d * h, Y(l)]],
			e: h * .09
		});
	};
	per(-.5, 0);
	per(.42, 2.2);
	const cor = [
		[-.68, .86],
		[-.3, .92],
		[.3, .9],
		[.62, 1],
		[.66, .66],
		[.42, .44],
		[0, .38],
		[-.5, .44],
		[-.7, .62]
	].map(([a, b]) => [X(a), Y(b)]);
	i.push({
		f: cor,
		k: 0
	}, {
		f: cor,
		k: .6
	}, {
		p: [...cor, cor[0]],
		e: h * .06
	});
	for (let k = 0; k < 6; k++) i.push({
		p: [[X(-.4 + k * .15), Y(.45)], [X(-.43 + k * .15), Y(.32)]],
		fino: true
	});
	per(-.36, 3.1);
	per(.55, 5.2);
	i.push({
		p: [[X(-.66), Y(.84)], [X(-.84 + .05 * Math.sin(t * 14)), Y(1.06)]],
		e: h * .08
	});
	const nx = .86 + puxa * d * .1;
	const ny = 1.28 + .03 * Math.sin(t * 5);
	const pe = [
		[.44, .94],
		[.62, .68],
		[nx + .04, ny - .1],
		[nx - .18, ny + .06]
	].map(([a, b]) => [X(a), Y(b)]);
	i.push({
		f: pe,
		k: 0
	}, {
		f: pe,
		k: .6
	}, {
		p: [...pe, pe[0]],
		e: h * .055
	});
	const ca = [
		[nx - .2, ny + .12],
		[nx + .02, ny + .2],
		[nx + .36, ny - .02],
		[nx + .38, ny - .13],
		[nx + .08, ny - .16],
		[nx - .16, ny - .08]
	].map(([a, b]) => [X(a), Y(b)]);
	i.push({
		f: ca,
		k: 0
	}, {
		f: ca,
		k: .85
	}, {
		p: [...ca, ca[0]],
		e: h * .05
	});
	i.push({
		f: roda(X(nx + .06), Y(ny + .05), h * .035, 7),
		k: 0
	});
	i.push({
		p: [
			[X(nx - .06), Y(ny + .18)],
			[X(nx - .16), Y(ny + .42)],
			[X(nx - .38), Y(ny + .46)]
		],
		c: true,
		e: h * .06
	}, {
		p: [
			[X(nx + .02), Y(ny + .18)],
			[X(nx - .04), Y(ny + .46)],
			[X(nx - .25), Y(ny + .56)]
		],
		c: true,
		e: h * .06
	});
	i.push({
		p: [[X(nx - .14), Y(ny + .08)], [X(nx - .34), Y(ny + .02 + .04 * Math.sin(t * 7))]],
		e: h * .08
	}, {
		p: [[X(nx + .22), Y(ny - .15)], [X(nx + .2), Y(ny - .34)]],
		e: h * .05
	});
	return {
		i,
		pesc: [X(.68), Y(1.04)]
	};
}
function caco(x, y, r, ang, seed, t) {
	const q = rnd(seed * 131 + 5);
	const n = 5 + Math.floor(q() * 3);
	const p = [];
	for (let k = 0; k < n; k++) {
		const a = ang + k / n * TAU$12 + (q() - .5) * .5;
		const d = r * (.7 + .45 * q());
		p.push([x + Math.cos(a) * d, y + Math.sin(a) * d]);
	}
	const c = [x + Math.cos(ang) * r * .2, y + Math.sin(ang) * r * .2];
	return [
		{
			f: p,
			k: 0
		},
		{
			f: [
				p[0],
				p[1],
				p[2],
				c
			],
			k: .8,
			t
		},
		{
			f: [
				c,
				p[2],
				p[3],
				...p.slice(4),
				p[0]
			],
			k: .24,
			t
		},
		{
			p: [...p, p[0]],
			e: r > 1.6 ? .3 : void 0,
			fino: r <= 1.6,
			t
		},
		{
			p: [
				p[0],
				c,
				p[2]
			],
			fino: true,
			t
		}
	];
}
const ARVORES = /* @__PURE__ */ new Map();
function racha(u0, v0, ang, l, seed, k) {
	const ch = `${u0},${v0},${ang},${l},${seed}`;
	let arv = ARVORES.get(ch);
	if (!arv) {
		const q = rnd(seed * 717 + 3);
		const gs = [];
		const vai = (u, v, a, L, d0, prof) => {
			const g = {
				p: [[u, v]],
				d: [d0]
			};
			gs.push(g);
			const n = Math.max(3, Math.round(L / .05));
			const s = L / n;
			const alvo = a;
			for (let i = 0; i < n; i++) {
				a += (q() - .5) * .95;
				u += Math.cos(a) * s;
				v += Math.sin(a) * s;
				if (u < 0 || u > 1 || v < 0 || v > 1) break;
				g.p.push([u, v]);
				g.d.push(d0 + (i + 1) * s);
				a += (alvo - a) * .3;
				if (prof < 2 && i > 1 && q() < (prof ? .1 : .2)) vai(u, v, a + (q() < .5 ? -1 : 1) * (.5 + q() * .6), L * (.25 + .3 * q()), d0 + (i + 1) * s, prof + 1);
			}
		};
		vai(u0, v0, ang, l, 0, 0);
		arv = gs;
		ARVORES.set(ch, gs);
	}
	const ate = Math.max(0, k) * l * 1.6;
	const out = [];
	for (const g of arv) {
		const p = [];
		for (let i = 0; i < g.p.length; i++) {
			if (g.d[i] <= ate) {
				p.push(g.p[i]);
				continue;
			}
			if (i && g.d[i - 1] < ate) {
				const f = (ate - g.d[i - 1]) / (g.d[i] - g.d[i - 1]);
				p.push([mix(g.p[i - 1][0], g.p[i][0], f), mix(g.p[i - 1][1], g.p[i][1], f)]);
			}
			break;
		}
		if (p.length > 1) out.push(p);
	}
	return out;
}
function massa(bs, k, t, o = {}) {
	if (k <= .03 || !bs.length) return [];
	const [t0, t1] = o.tons ?? [5, 1];
	const cheia = k > .6;
	const out = [];
	const bola = (a, b, c, n = 14) => roda(a, b, c, n, c * .88);
	if (o.chao !== void 0) {
		const q = [...bs].sort((m, n) => m[0] - n[0]);
		const f = [
			[q[0][0] - q[0][2], o.chao],
			...q.map(([a, b]) => [a, b]),
			[q[q.length - 1][0] + q[q.length - 1][2], o.chao]
		];
		if (cheia) out.push({
			f,
			k: 0
		});
		out.push({
			f,
			k: .34 * k,
			t: t0,
			v: true
		});
	}
	if (cheia) for (const [a, b, c] of bs) out.push({
		f: bola(a, b, c),
		k: 0
	});
	for (const [a, b, c] of bs) out.push({
		f: bola(a, b, c),
		k: .36 * k,
		t: t0,
		v: true
	});
	bs.forEach(([a, b, c], n) => {
		out.push({
			f: bola(a - c * .2, b - c * .24, c * .66, 12),
			k: .42 * k,
			t: t1,
			v: true
		});
		let p = [];
		const fecha = () => {
			if (p.length > 2 && k > .25) out.push({
				p,
				c: true,
				e: o.e ?? .45,
				fino: k < .6 || c < 1.4,
				t: t1
			});
			p = [];
		};
		for (let i = 0; i <= 22; i++) {
			const g = Math.PI * (.98 + i / 22 * 1.04);
			const x = a + Math.cos(g) * c;
			const y = b + Math.sin(g) * c * .88;
			if (bs.some(([m, w, r], j) => j !== n && ((x - m) / r) ** 2 + ((y - w) / (r * .88)) ** 2 < .94)) fecha();
			else p.push([x, y]);
		}
		fecha();
		if (k > .45 && c > 1.6 && n % 2 === 0) {
			const g0 = t * 1.6 + n * 1.9;
			out.push({
				p: [
					0,
					1,
					2,
					3,
					4,
					5
				].map((i) => [a + Math.cos(g0 + i * .55) * c * (.62 - i * .085), b + Math.sin(g0 + i * .55) * c * (.55 - i * .075)]),
				c: true,
				fino: true,
				t: t0
			});
		}
	});
	return out;
}
function rolo(x, y, r, seed, t, k, tons = [5, 1]) {
	const q = rnd(seed * 53 + 11);
	const bs = [];
	for (let n = 0; n < 7; n++) {
		const a = n / 7 * TAU$12 + q() * .7;
		const w = .55 + .45 * q();
		bs.push([
			x + Math.cos(a) * r * .72 + .1 * r * Math.sin(t * 1.6 + n * 2),
			y + Math.sin(a) * r * .42,
			r * .55 * w + .04 * r * Math.sin(t * 2.4 + n)
		]);
	}
	bs.push([
		x,
		y,
		r * .6
	]);
	return massa(bs, k, t, { tons });
}
function nuvem(x, y, w, seed, t, k = 1) {
	if (k <= .02) return [];
	const q = rnd(seed * 97 + 7);
	const n = 6 + Math.floor(q() * 3);
	const topo = [];
	const arcos = [];
	for (let i = 0; i < n; i++) {
		const u = i / (n - 1);
		const c = x - w / 2 + u * w;
		const h = w * (.045 + .13 * Math.sin(Math.PI * Math.min(1, Math.max(0, u * .94 + .03))) * (.6 + .5 * q())) * (1 + .05 * Math.sin(t * .7 + i));
		const l = w / (n - 1) * .66;
		const arc = [];
		for (let g = 0; g <= 6; g++) arc.push([c - Math.cos(g / 6 * Math.PI) * l, y - Math.sin(g / 6 * Math.PI) * h]);
		arcos.push(arc);
		topo.push(...arc);
	}
	const f = [
		...topo,
		[x + w * .62, y],
		[x - w * .62, y]
	];
	const o = [];
	if (k > .7) o.push({
		f,
		k: 0
	});
	o.push({
		f,
		k: .3 * k,
		t: 4,
		v: true
	});
	for (const a of arcos) {
		o.push({
			f: [...a.map(([p, r]) => [p - w * .008, y - (y - r) * .96]), a[0]],
			k: .2 * k,
			t: 5,
			v: true
		});
		if (k > .4) o.push({
			p: a.slice(0, 6),
			c: true,
			fino: true,
			t: k > .7 ? 5 : 4
		});
	}
	for (let i = 0; i < 5; i++) {
		const a = x + (q() - .5) * w * .8;
		const l = w * (.1 + .2 * q());
		o.push({
			p: [
				[a - l, y + .5 + i * .55],
				[a, y + .35 + i * .55],
				[a + l, y + .55 + i * .55]
			],
			c: true,
			fino: true,
			t: 4
		});
	}
	return o;
}
function desfaz(x, y, h, seed, u, n = 60) {
	if (u <= 0 || u >= 1) return [];
	const q = rnd(seed * 311 + 9);
	const o = [];
	for (let k = 0; k < n; k++) {
		const a = q();
		const l = a < .2 ? .09 : a < .75 ? .13 : .06;
		const at = q() * .35;
		const v = Math.max(0, (u - at) / (1 - at));
		if (v >= 1) continue;
		const px = x + (q() - .5) * 2 * l * h + Math.sin(v * 5 + k) * .05 * h * v + v * v * h * (q() - .2) * .5;
		const py = y - (1 - a) * h - v * v * h * (.3 + .6 * q());
		o.push({
			dot: [
				px,
				py,
				Math.max(.12, Math.min(.34, h * .013) * (1 - v * .6))
			],
			t: v > .55 ? 5 : v > .25 ? 1 : 2
		});
	}
	return o;
}
// src/ui/conto/estrelaviva.ts
const TAU$11 = Math.PI * 2;
const CEU = (() => {
	const r = rnd(4211);
	return Array.from({ length: 110 }, (_, i) => ({
		x: r() * 124,
		y: -9 + Math.pow(r(), 1.15) * 45,
		r: .16 + r() * .2,
		g: i % 9 === 0,
		f: r() * TAU$11,
		v: .6 + r() * 1.4
	}));
})();
const ceu = (t, o = {}) => {
	const out = [];
	const e = o.esc ?? 1;
	for (const s of CEU.slice(0, o.n ?? CEU.length)) {
		if (s.y > (o.ate ?? 40)) continue;
		const x = ((s.x + t * (o.anda ?? .5)) % 124 + 124) % 124 - 2;
		const b = .5 + .5 * Math.sin(t * s.v * 2.4 + s.f);
		if (s.g) {
			const l = (.55 + .6 * b) * e;
			out.push({
				p: [[x - l, s.y], [x + l, s.y]],
				fino: true,
				reto: true
			}, {
				p: [[x, s.y - l * 1.25], [x, s.y + l * 1.25]],
				fino: true,
				reto: true
			}, { dot: [
				x,
				s.y,
				.3 * e
			] });
		} else out.push({
			dot: [
				x,
				s.y,
				s.r * e
			],
			t: b > .35 ? b > .75 ? 2 : 0 : 4
		});
	}
	return out;
};
const NUVENS = [
	[
		16,
		6.5,
		30,
		.55
	],
	[
		58,
		-2.5,
		40,
		.4
	],
	[
		97,
		10.5,
		25,
		.65
	],
	[
		126,
		1,
		34,
		.5
	],
	[
		-14,
		15.5,
		22,
		.75
	]
];
const nuvens = (t, o = {}) => {
	const out = [];
	NUVENS.forEach(([x0, y0, w, v], n) => {
		let x = ((x0 + t * v * (o.corre ?? 1) + 40) % 200 + 200) % 200 - 40;
		let y = y0 - (o.sobe ?? 0);
		let k = o.k ?? 1;
		if (o.furo) {
			const dx = x - o.furo.x;
			const dy = (y - o.furo.y) * 1.6;
			const d = Math.hypot(dx, dy) || 1;
			const em = o.furo.r * Math.exp(-d / 90) * o.furo.k;
			x += dx / d * em;
			y += dy / d * em * .35;
			k *= 1 - .62 * o.furo.k * Math.exp(-d / 60);
		}
		out.push(...nuvem(x, y, w, n + 3, t, k));
	});
	return out;
};
const ceuGira = (a, v) => {
	const out = [];
	const r = rnd(9090);
	for (let k = 0; k < 95; k++) {
		const d = 6 + 92 * Math.sqrt(r());
		const g = r() * TAU$11 + a;
		const l = Math.max(.004, v * (.7 + .6 * r()));
		const x = 66 + Math.cos(g) * d;
		const y = -7 + Math.sin(g) * d * .8;
		const t = r() < .4 ? 1 : 5;
		if (x < -8 || x > 128 || y < -14 || y > 40) continue;
		if (l * d < .7) out.push({
			dot: [
				x,
				y,
				.2 + .12 * (t === 1 ? 1 : 0)
			],
			t
		});
		else out.push({
			p: [
				0,
				.25,
				.5,
				.75,
				1
			].map((u) => [66 + Math.cos(g - l * u) * d, -7 + Math.sin(g - l * u) * d * .8]),
			fino: true,
			reto: true,
			t
		});
	}
	return out;
};
const vento$2 = (t, x, f = 1) => f * (.28 + .22 * Math.sin(t * 3.1 - x * .12) + .1 * Math.sin(t * 7.3 - x * .3));
const ABAIXA = (l) => ({
	le: [-44, 38],
	ld: [44, -34],
	be: [-150, 128],
	bd: [150, -128],
	inc: l * 20,
	cab: l * 18
});
const estrela = (x, y, ang, r, t, L, n) => {
	const q = rnd(77);
	const ca = Math.cos(ang);
	const sa = Math.sin(ang);
	const at = (a, b) => [x - ca * a - sa * b, y - sa * a + ca * b];
	const out = [{
		f: [
			at(-r * .4, r * .95),
			at(-r * .4, -r * .95),
			at(L * .55, -r * .22),
			at(L * .62, 0),
			at(L * .55, r * .22)
		],
		k: .34,
		t: 0
	}];
	for (let k = 0; k < n; k++) {
		const o = (q() - .5) * 2;
		const l = L * (.45 + .55 * q());
		const f = q() * TAU$11;
		const p = [];
		for (let u = 0; u <= 1.001; u += .125) p.push(at(r * .5 + l * u, o * r * (.95 - .55 * u) + Math.sin(u * 9 - t * 15 + f) * r * .2 * u));
		out.push({
			p,
			c: true,
			fino: k % 3 !== 0,
			e: r * .16
		});
	}
	for (let k = 0; k < n; k++) {
		const u = (q() + t * (.9 + q())) % 1;
		const [a, b] = at(r + L * u * .9, (q() - .5) * r * (1.4 + 3 * u));
		out.push({
			dot: [
				a,
				b,
				r * .12 * (1 - u) + .12
			],
			t: u > .6 ? 4 : 1
		});
	}
	for (let k = 0; k < 4; k++) {
		const a = ang + k * TAU$11 / 4 + TAU$11 / 8;
		const l = r * (2.7 + .9 * Math.sin(t * 23 + k * 2.4));
		const n = [Math.cos(a + TAU$11 / 4) * r * .26, Math.sin(a + TAU$11 / 4) * r * .26];
		out.push({
			f: [
				[x + n[0], y + n[1]],
				[x + Math.cos(a) * l, y + Math.sin(a) * l],
				[x - n[0], y - n[1]]
			],
			k: 1
		});
	}
	if (r > 1.6) for (const [d, q] of [[1.75, .95], [2.35, .7]]) {
		const p = [];
		for (let u = -1; u <= 1.01; u += .25) p.push([x + Math.cos(ang + u * q) * r * d, y + Math.sin(ang + u * q) * r * d]);
		out.push({
			p,
			c: true,
			fino: d > 2,
			e: r * .14,
			t: d > 2 ? 0 : 2
		});
	}
	out.push({
		f: roda(x, y, r * .78, 16),
		k: 1,
		t: 3
	});
	return out;
};
const plano3 = (t) => {
	const r = rnd(991);
	const risco = Array.from({ length: 52 }, () => {
		const v = 70 + r() * 90;
		const l = v * .055;
		const x = 130 - (r() * 160 + t * v) % 170;
		const y = r() * 92 - 24 - (x - 60) * -.34;
		return {
			p: [[x, y - 0], [x + l, y + l * .34]],
			fino: true,
			reto: true,
			t: v > 120 ? 1 : 4
		};
	});
	const k = suave(t / 1.8);
	const x = mix(46, 76, k) + .8 * Math.sin(t * 17);
	const y = mix(17, 30, k) + .6 * Math.sin(t * 23);
	return {
		g: [{
			i: risco,
			ferve: 0
		}, { i: estrela(x, y, .33, mix(5.4, 7.6, k), t, 78, 26) }],
		luz: .12 + .05 * Math.sin(t * 19)
	};
};
const TURMA = [
	{
		x: 13,
		h: 27,
		r: {
			saia: .24,
			listras: 3,
			cabelo: "pano"
		},
		b: 1
	},
	{
		x: 29,
		h: 29,
		r: {
			saia: .08,
			listras: 1,
			cabelo: "curto"
		},
		b: 0
	},
	{
		x: 42,
		h: 16,
		r: {
			crianca: true,
			saia: .1,
			cabelo: "solto"
		},
		b: 1
	},
	{
		x: 57,
		h: 30,
		r: {
			saia: .26,
			listras: 4
		},
		b: 2
	},
	{
		x: 76,
		h: 28,
		r: {
			saia: .1,
			listras: 2,
			cabelo: "coque"
		},
		b: 0
	},
	{
		x: 91,
		h: 17,
		r: {
			crianca: true,
			saia: .09,
			cabelo: "curto"
		},
		b: 1
	},
	{
		x: 106,
		h: 28,
		r: {
			saia: .25,
			listras: 2,
			cabelo: "solto"
		},
		b: 1
	}
];
const plano4 = (t) => {
	const ex = -18 + t * 78;
	const i = [];
	const so = [];
	TURMA.forEach((p, n) => {
		const d = (ex - p.x) / 40;
		const viu = de(ex, p.x - 62, p.x - 26);
		const ang = cl(d, -1, 1) * 34;
		const sobe = viu * salta(t, .15 + n * .09, .55 + n * .09);
		const ap = 180 - ang * 1.3;
		const base = {
			...EM_PE,
			inc: 1.5 * Math.sin(t * 2 + n),
			cab: (n % 2 ? 6 : -6) * (1 - viu)
		};
		const olha = {
			le: [-9, -4],
			ld: [9, 4],
			be: p.b === 1 ? [-(ap - 20) + 40, -(ap - 40)] : [-20, -10],
			bd: p.b === 2 ? [128, 186] : [ap - 12, ap + 4],
			inc: ang * .22,
			cab: ang * .8
		};
		const jarro = p.b === 2;
		const cai = jarro ? Math.max(0, t - .72) : 0;
		const pose = mistura(base, olha, jarro ? viu : sobe);
		if (jarro) pose.bd = cai > 0 ? [mix(128, 60, de(cai, 0, .2)), mix(186, 110, de(cai, 0, .2))] : [128, 186];
		if (jarro) pose.be = cai > 0 ? [mix(-14, -128, de(cai, .05, .3)), mix(-6, 160, de(cai, .05, .3))] : [-14, -6];
		const gy = 45.4 + n % 2 * .8;
		so.push({
			f: [
				[p.x - p.h * .1, gy],
				[p.x + p.h * .1, gy],
				[p.x + p.h * .1 - d * p.h * .7, gy + 1.7],
				[p.x - p.h * .1 - d * p.h * .7, gy + 1.7]
			],
			k: .4,
			t: 4
		});
		i.push(...figura(p.x, gy, p.h, pose, {
			...p.r,
			rosto: 2,
			jarro: jarro && cai <= 0,
			vento: vento$2(t, p.x, .8) - .5 * Math.exp(-((d + .2) ** 2) * 8)
		}));
		if (jarro && cai > 0) {
			const y = 12.5 + 60 * cai * cai;
			const x = p.x + 3 + cai * 9;
			if (y < 43) i.push({
				f: roda(x, y, 1.9, 9, 2.2),
				k: 0
			}, {
				f: roda(x, y, 1.9, 9, 2.2),
				k: .4
			}, { p: roda(x, y, 1.9, 9, 2.2) }, {
				p: [[x - 1, y - 2.6], [x + 1, y - 2.6]],
				e: .5
			});
			else {
				const q = cai - .71;
				for (let k = 0; k < 9; k++) i.push({ p: [[x + (k - 4) * 9 * q, 45 - Math.max(0, 16 * q * (1 + k % 3 * .5) - 48 * q * q)], [x + (k - 4) * 9 * q + 1.1, 44.4 - Math.max(0, 16 * q * (1 + k % 3 * .5) - 48 * q * q)]] });
			}
		}
	});
	return {
		g: [
			{
				i: ceu(t, {
					anda: -2,
					esc: 1.3,
					ate: 28
				}),
				ferve: 0
			},
			{ i: estrela(ex, 7.5 + t * 1.2, .05, 2.5, t, 46, 14) },
			{ i: so },
			{
				i,
				ferve: 2
			}
		],
		luz: .16 * Math.exp(-(((ex - 60) / 45) ** 2))
	};
};
// src/ui/conto/cidadeviva.ts
const G$5 = Math.PI / 180;
const TAU$10 = Math.PI * 2;
const PERTO = .35;
const lente = (c) => {
	const cy = Math.cos(c.yaw * G$5);
	const sy = Math.sin(c.yaw * G$5);
	const cp = Math.cos(c.pitch * G$5);
	const sp = Math.sin(c.pitch * G$5);
	const cam = ([x, y, z]) => {
		const dx = x - c.p[0];
		const dy = y - c.p[1];
		const dz = z - c.p[2];
		const x1 = dx * cy - dz * sy;
		const z1 = dx * sy + dz * cy;
		return [
			x1,
			dy * cp - z1 * sp,
			dy * sp + z1 * cp
		];
	};
	const tela = ([x, y, z]) => [60 + c.f * x / z, 25 - c.f * y / z];
	const corta = (ps, fecha) => {
		const o = [];
		const n = ps.length;
		for (let i = 0; i < (fecha ? n : n - 1); i++) {
			const a = ps[i];
			const b = ps[(i + 1) % n];
			if (a[2] >= PERTO) o.push(a);
			if (a[2] >= PERTO !== b[2] >= PERTO) {
				const u = (PERTO - a[2]) / (b[2] - a[2]);
				o.push([
					mix(a[0], b[0], u),
					mix(a[1], b[1], u),
					PERTO
				]);
			}
		}
		if (!fecha && ps[n - 1][2] >= PERTO) o.push(ps[n - 1]);
		return o;
	};
	const poli = (ps) => corta(ps.map(cam), true).map(tela);
	const linha = (ps) => corta(ps.map(cam), false).map(tela);
	return {
		cam,
		poli,
		linha,
		ponto: (p) => {
			const q = cam(p);
			return q[2] < PERTO ? null : {
				x: tela(q)[0],
				y: tela(q)[1],
				k: c.f / q[2],
				z: q[2]
			};
		}
	};
};
const tomDe = (d) => d > 92 ? 4 : d > 56 ? 5 : d > 34 ? 1 : void 0;
var Risco = class {
	c;
	o = [];
	L;
	dia = false;
	constructor(c) {
		this.c = c;
		this.L = lente(c);
	}
	dist(x, y, z) {
		return Math.hypot(x - this.c.p[0], (y - this.c.p[1]) * .6, z - this.c.p[2]);
	}
	sombra;
	naSombra(em) {
		return !!this.sombra && !!em && em[1] > this.sombra[0] && em[0] > this.sombra[1] && em[0] < this.sombra[2];
	}
	bota(d, i, livre = false, em) {
		if (this.naSombra(em)) i = i.map((q) => "f" in q ? {
			...q,
			k: q.k * .3,
			t: 4
		} : "p" in q && q.apaga ? q : {
			...q,
			t: "p" in q && !q.fino ? 5 : 4
		});
		const t = livre ? void 0 : tomDe(d);
		if (t !== void 0) {
			for (const q of i) if (q.t === void 0 || q.t < 4 && t === 4) q.t = t;
		}
		this.o.push({
			d,
			i
		});
	}
	r(ps, o = {}) {
		const p = this.L.linha(ps);
		return p.length > 1 ? [{
			p,
			...o
		}] : [];
	}
	f(ps, k, t) {
		const f = this.L.poli(ps);
		return f.length > 2 ? [{
			f,
			k,
			t
		}] : [];
	}
	caixa(x0, y0, z0, x1, y1, z1, o = {}) {
		const [cx, cy, cz] = this.c.p;
		const i = [];
		const face = (ps, k, t) => {
			if (this.dia && t === 4) t = 5;
			i.push(...this.f(ps, k, t));
			i.push(...this.r([...ps, ps[0]], { e: o.e }));
		};
		const w = x1 - x0;
		const d = z1 - z0;
		const D = this.dia;
		if (cy > y1) face([
			[
				x0,
				y1,
				z0
			],
			[
				x1,
				y1,
				z0
			],
			[
				x1,
				y1,
				z1
			],
			[
				x0,
				y1,
				z1
			]
		], D ? .52 : o.to ?? .2, 4);
		if (cx < x0) {
			face([
				[
					x0,
					y0,
					z0
				],
				[
					x0,
					y1,
					z0
				],
				[
					x0,
					y1,
					z1
				],
				[
					x0,
					y0,
					z1
				]
			], D ? .42 : o.la ?? .14, 4);
			if (o.na) i.push(...o.na("esq", (u, y) => [
				x0,
				y,
				z0 + u * d
			], d));
		}
		if (cx > x1) {
			face([
				[
					x1,
					y0,
					z0
				],
				[
					x1,
					y1,
					z0
				],
				[
					x1,
					y1,
					z1
				],
				[
					x1,
					y0,
					z1
				]
			], D ? .03 : o.la ?? .14, 4);
			if (o.na) i.push(...o.na("dir", (u, y) => [
				x1,
				y,
				z0 + u * d
			], d));
		}
		if (cz < z0) {
			face([
				[
					x0,
					y0,
					z0
				],
				[
					x0,
					y1,
					z0
				],
				[
					x1,
					y1,
					z0
				],
				[
					x1,
					y0,
					z0
				]
			], D ? Math.max(o.fr ?? 0, .2) : o.fr ?? 0, D ? 4 : void 0);
			if (o.na) i.push(...o.na("fr", (u, y) => [
				x0 + u * w,
				y,
				z0
			], w));
		}
		return i;
	}
};
let ERA = 0;
const sumiu = (n) => ERA > 0 && hash(n * 31 + 7, n * 17 + 3) * .94 + .03 < ERA;
const fachada = (R, seed, y0, h, d, porta) => (_f, at, w) => {
	const q = rnd(seed * 977 + (_f === "fr" ? 3 : 71));
	const i = [];
	if (d > 110) return i;
	const n = Math.max(1, Math.round(w / 2.3));
	const pd = porta ? Math.floor(q() * n) : -1;
	for (let k = 0; k < n; k++) {
		const u = (k + .5) / n;
		const m = .42 / w;
		const acesa = q() < .52 && !sumiu(seed * 11 + k + (_f === "fr" ? 0 : 500));
		if (k === pd) {
			const a = [
				at(u - m * 1.15, y0),
				at(u - m * 1.15, y0 + 1.5),
				at(u - m * .7, y0 + 1.95),
				at(u, y0 + 2.1),
				at(u + m * .7, y0 + 1.95),
				at(u + m * 1.15, y0 + 1.5),
				at(u + m * 1.15, y0)
			];
			if (R.dia) i.push(...R.f(a, 0));
			else if (acesa) i.push(...R.f(a, .6, 6));
			i.push(...R.r(a, { fino: d > 24 }));
		} else {
			const a = [
				at(u - m * .8, y0 + 1.35),
				at(u - m * .8, y0 + 2.15),
				at(u + m * .8, y0 + 2.15),
				at(u + m * .8, y0 + 1.35)
			];
			if (R.dia) i.push(...R.f(a, 0), ...d < 40 ? R.r([...a, a[0]], { fino: true }) : []);
			else if (acesa) i.push(...R.f(a, 1, 6));
			else if (d < 48) i.push(...R.r([...a, a[0]], { fino: true }));
		}
	}
	if (d < 30) {
		const m = Math.round(w * h * .5);
		for (let k = 0; k < m; k++) {
			const u = q();
			const y = y0 + .15 + q() * (h - 1.1);
			const l = (.35 + q() * .4) / w;
			if (u + l < 1) i.push(...R.r([
				at(u, y),
				at(u + l, y),
				at(u + l, y + .22)
			], {
				fino: true,
				t: 4
			}));
		}
		for (let k = 0; k < Math.round(w / .9); k++) {
			const u = (k + .5) / Math.round(w / .9);
			i.push(...R.f([
				at(u - .09 / w, y0 + h - .95),
				at(u - .09 / w, y0 + h - .78),
				at(u + .09 / w, y0 + h - .78),
				at(u + .09 / w, y0 + h - .95)
			], .7, 5));
		}
	}
	if (ERA > .35 && d < 60) {
		const q2 = rnd(seed * 71 + 5);
		for (let k = 0; k < Math.round(w * .45); k++) {
			const quer = q2();
			let u = q2();
			const l = .5 + q2() * 2.2;
			const r = q2() < .35 ? .4 + q2() * 1.4 : 0;
			const p = [];
			for (let m = 0; m <= 5; m++) {
				p.push(at(cl(u), Math.max(y0, y0 + h - .25 - r - l * m / 5)));
				u += (q2() - .5) * .75 / w;
			}
			if (quer < (ERA - .35) * 1.4) i.push(...R.r(p, {
				fino: true,
				t: d > 34 ? 4 : 5
			}));
		}
	}
	if (d < 46 && !sumiu(seed + 900)) {
		const z = [];
		const s = Math.max(6, Math.round(w * 1.6));
		for (let k = 0; k <= s * 2; k++) z.push(at(k / (s * 2), y0 + h - (k % 2 ? .62 : .3)));
		i.push(...R.r(z, { fino: true }));
	}
	return i;
};
const BLOCOS = (() => {
	const b = [];
	const q = rnd(20771);
	for (const l of [-1, 1]) for (let z = -2; z < 33; z += 5.5) for (let n = 0; n < 3; n++) {
		if (l > 0 && z > 5 && z < 13 && n < 1) continue;
		const x = 9.8 + n * 4.4;
		const h = 3.6 + (q() - .5) * .7;
		b.push([
			l > 0 ? x : -x - 4.4,
			z,
			4.4,
			5.3,
			0,
			3.6 * n + h + (n === 2 ? q() * 1.6 : 0)
		]);
	}
	for (let z = 33; z < 74; z += 5.6) for (const l of [-1, 1]) for (let n = 0; n < 3; n++) {
		const x = (l > 0 ? 3.6 : 8.4) + n * 5;
		b.push([
			l > 0 ? x : -x - 5,
			z,
			5,
			5.4,
			0,
			3.5 + n * 2.6 + q() * 2.2
		]);
	}
	for (let k = 0; k < 64; k++) {
		const z = 78 + q() * 34;
		const x = -64 + q() * 128;
		if (x > -8 && x < 4) continue;
		b.push([
			x,
			z,
			4 + q() * 4,
			4,
			0,
			2.6 + q() * 3.4 + (z - 78) * .05
		]);
	}
	for (let k = 0; k < 40; k++) {
		const l = q() < .5 ? -1 : 1;
		b.push([
			l * (25 + q() * 26),
			-2 + q() * 76,
			5,
			5,
			0,
			4 + q() * 7
		]);
	}
	return b;
})();
const DADO = {
	x: 19,
	z: 142,
	s: 40,
	y: 1,
	a: 32
};
const CANAL = {
	x0: -.3,
	x1: 1.3,
	z: 12
};
const GENTE = [
	{
		a: [-9, 11],
		b: [-1.5, 27],
		h: 1.7,
		v: 1.1,
		f: .1,
		r: {
			saia: .25,
			listras: 3,
			jarro: true
		}
	},
	{
		a: [-8.6, 26],
		b: [-2.4, 6],
		h: 1.75,
		v: 1,
		f: .55,
		r: {
			saia: .08,
			listras: 1,
			cabelo: "curto"
		}
	},
	{
		a: [2.4, 30],
		b: [3.6, 9.5],
		h: 1.68,
		v: .9,
		f: .2,
		r: {
			saia: .24,
			listras: 2,
			cabelo: "solto"
		}
	},
	{
		a: [-7, 15],
		b: [-3, 24],
		h: 1.05,
		v: 2.6,
		f: 0,
		r: {
			crianca: true,
			saia: .1,
			cabelo: "solto"
		},
		corre: .8
	},
	{
		a: [-7.6, 14.2],
		b: [-3.8, 23.5],
		h: 1.1,
		v: 2.6,
		f: .93,
		r: {
			crianca: true,
			saia: .08,
			cabelo: "curto"
		},
		corre: .8
	},
	{
		a: [-6, 60],
		b: [-3, 20],
		h: 1.72,
		v: 1.1,
		f: .35,
		r: {
			saia: .2,
			listras: 1
		}
	},
	{
		a: [-2, 30],
		b: [-4.6, 62],
		h: 1.7,
		v: 1,
		f: .6,
		r: {
			saia: .26,
			listras: 3,
			jarro: true
		}
	},
	{
		a: [-7, 44],
		b: [-1.4, 38],
		h: 1.7,
		v: .8,
		f: .1,
		r: {
			saia: .1,
			listras: 1,
			cabelo: "pano"
		}
	},
	{
		a: [8.5, 13.6],
		b: [2.6, 13.6],
		h: 1.66,
		v: .9,
		f: .7,
		r: {
			saia: .23,
			listras: 2,
			jarro: true
		}
	},
	{
		a: [-9, 3],
		b: [8, 4.2],
		h: 1.75,
		v: 1.2,
		f: .3,
		r: {
			saia: .12,
			listras: 2,
			cabelo: "coque"
		}
	}
];
const vento$1 = (t, x) => .26 + .22 * Math.sin(t * 3.1 - x * .3) + .09 * Math.sin(t * 7.3 - x);
const pontoCasa = (u, v, y) => {
	const a = u - DADO.s / 2;
	const e = v - DADO.s / 2;
	return [
		DADO.x + a * Math.cos(DADO.a * G$5) - e * Math.sin(DADO.a * G$5),
		DADO.y + y,
		DADO.z + a * Math.sin(DADO.a * G$5) + e * Math.cos(DADO.a * G$5)
	];
};
const RACHAS = [
	[[
		-.42,
		.75,
		5
	], [
		-1.2,
		.8,
		11
	]],
	[
		[
			-.35,
			.8,
			31
		],
		[
			-.85,
			.95,
			17
		],
		[
			-1.4,
			.65,
			8
		]
	],
	[]
];
const BEIRA_A = [
	[.44, 1],
	[.44, .945],
	[.385, .945],
	[.385, .9],
	[.32, .88],
	[.32, .815],
	[.25, .8],
	[.235, .74],
	[.165, .72],
	[.15, .655],
	[.085, .63],
	[.07, .56],
	[0, .53]
];
const BEIRA_B = [
	[0, .53],
	[.06, .58],
	[.075, .655],
	[.14, .67],
	[.155, .73],
	[.215, .74],
	[.225, .81],
	[.29, .83],
	[.3, .885],
	[.355, .9],
	[.36, .955],
	[.41, .965],
	[.41, 1]
];
const BEIRA_T = [
	[
		.41,
		0,
		1
	],
	[
		.44,
		.07,
		.985
	],
	[
		.41,
		.11,
		.93
	],
	[
		.43,
		.2,
		.915
	],
	[
		.36,
		.24,
		.86
	],
	[
		.37,
		.31,
		.845
	],
	[
		.29,
		.34,
		.8
	],
	[
		.27,
		.42,
		.835
	],
	[
		.17,
		.41,
		.82
	],
	[
		.15,
		.47,
		.9
	],
	[
		.06,
		.46,
		.93
	],
	[
		.05,
		.48,
		.99
	],
	[
		0,
		.44,
		1
	]
];
const casaDado3d = (R, o = {}, perto = false) => {
	const s = DADO.s;
	const pc = pontoCasa;
	const casa = [];
	const dn = o.dano ?? 0;
	const faceC = (at, pips, risca, cx, cy, n) => {
		const q = [
			at(0, 0),
			at(0, 1),
			at(1, 1),
			at(1, 0)
		];
		casa.push(...R.f(q, 0), ...o.claro ? R.f(q, [
			.2,
			.6,
			.85
		][n], [
			5,
			0,
			1
		][n]) : R.f(q, n === 2 ? .2 : risca ? .05 : .09, 0));
		const ap = o.claro && n !== 0 ? { apaga: true } : {};
		if (o.claro) risca = n === 0;
		if (perto) {
			const r = rnd(n * 37 + 2);
			for (let k = 1; k < 16; k++) {
				casa.push(...R.r([at(0, k / 16), at(1, k / 16)], {
					fino: true,
					t: 4,
					...ap
				}));
				for (let m = 0; m < 9; m++) {
					const u = (m + k % 2 * .5 + r() * .2) / 9;
					if (u > .02 && u < .98) casa.push(...R.r([at(u, k / 16), at(u, (k + 1) / 16)], {
						fino: true,
						t: 4,
						...ap
					}));
				}
			}
		}
		if (risca) for (let u0 = -.4; u0 < 1; u0 += perto ? .05 : o.mini ? .2 : .075) {
			const va = Math.max(0, -u0 / .4);
			const vb = Math.min(1, (1 - u0) / .4);
			if (vb > va) casa.push(...R.r([at(u0 + .4 * va, va), at(u0 + .4 * vb, vb)], {
				fino: true,
				t: perto ? 5 : 0
			}));
		}
		casa.push(...R.r([...q, q[0]], { e: perto ? .8 : .62 }));
		if (dn > 0) {
			const mu = (u) => cx ? 1 - u : u;
			const mv = (v) => cy ? v : 1 - v;
			for (const [ang, l, sd] of o.mini ? [] : RACHAS[n]) {
				const fr = o.frio ?? 0;
				for (const p of racha(.13, .7, ang, l, sd, dn)) {
					const w = p.map(([a, b]) => at(mu(a), mv(b)));
					if (o.claro) casa.push(...R.r(w, {
						e: .55,
						apaga: true
					}));
					else casa.push(...R.r(w, {
						e: perto ? 1.5 : .75,
						apaga: true
					}), ...R.r(w, {
						e: perto ? .4 : void 0,
						fino: !perto,
						t: 2
					}));
				}
				if (fr > 0) for (const p of racha(.13, .7, ang, l, sd, dn * fr)) casa.push(...R.r(p.map(([a, b]) => at(mu(a), mv(b))), {
					e: perto ? .8 : .42,
					t: 7
				}));
			}
		}
		for (const [u, v, k] of pips) {
			const c = [];
			const c2 = [];
			for (let m = 0; m <= 20; m++) {
				const w = .078 * (k ?? 1);
				c.push(at(u + Math.cos(m / 20 * TAU$10) * w, v + Math.sin(m / 20 * TAU$10) * w));
				if (m >= 11 && m <= 19) c2.push(at(u + Math.cos(m / 20 * TAU$10) * w * .8, v + Math.sin(m / 20 * TAU$10) * w * .8));
			}
			casa.push(...R.f(c, 0), ...R.r(c, { e: perto ? .6 : .4 }));
			if (perto) casa.push(...R.r(c2, {
				e: .4,
				t: 5
			}));
		}
	};
	if (R.c.p[1] > DADO.y + s) faceC((u, v) => pc(u * s, v * s, s), [[
		.5,
		.5,
		1.7
	]], false, 0, 0, 2);
	faceC((u, v) => pc(0, (1 - u) * s, v * s), [
		[.25, .25],
		[.5, .5],
		[.75, .75]
	], true, 1, 1, 0);
	faceC((u, v) => pc(u * s, 0, v * s), [[.27, .73], [.73, .27]], false, 0, 1, 1);
	if (dn > 0) {
		const fr = o.frio ?? 0;
		const pA = BEIRA_A.map(([d, v]) => pc(0, d * s, v * s));
		const pB = BEIRA_B.map(([d, v]) => pc(d * s, 0, v * s));
		const pT = BEIRA_T.map(([d, e, v]) => pc(d * s, e * s, v * s));
		const volta = [
			...pA,
			...pB.slice(1),
			...pT.slice(1, -1)
		];
		const q = R.L.poli([
			...pA,
			...pB.slice(1),
			pc(0, 0, s)
		]);
		casa.push(...R.f(BEIRA_T.map(([d, e]) => pc(d * s, e * s, s)).concat([pc(0, 0, s)]), 0));
		if (q.length > 2) {
			const ac = R.L.ponto(pc(0, 0, s));
			casa.push({
				f: q,
				k: 0
			});
			if (ac) for (const [m, n] of [
				[pc(0, .44 * s, s), pc(0, 0, s)],
				[pc(0, 0, s), pc(.41 * s, 0, s)],
				[pc(0, 0, s), pc(0, 0, .53 * s)]
			]) casa.push(...R.r([m, n], {
				e: perto ? 1.9 : 1.5,
				apaga: true
			}));
		}
		const fu = pc(.27 * s, .29 * s, .6 * s);
		const n = volta.length;
		for (let k = 0; k < n; k++) {
			const m = volta[k];
			const w = volta[(k + 1) % n];
			const lado = k < pA.length - 1 ? 0 : k < pA.length + pB.length - 2 ? 1 : 2;
			casa.push(...R.f([
				m,
				w,
				fu
			], 0), ...R.f([
				m,
				w,
				fu
			], lado === 2 ? .16 + .08 * (k % 2) : lado === 0 ? .3 + .12 * (k % 2) : .44 + .14 * (k % 2), 0));
			if (perto || !o.mini) for (const u of perto ? [
				.3,
				.55,
				.78
			] : [.5]) casa.push(...R.r([[
				mix(m[0], fu[0], u),
				mix(m[1], fu[1], u),
				mix(m[2], fu[2], u)
			], [
				mix(w[0], fu[0], u),
				mix(w[1], fu[1], u),
				mix(w[2], fu[2], u)
			]], {
				fino: true,
				t: lado === 2 ? 5 : 4
			}));
		}
		if (fr > 0) for (let k = 0; k < n; k += 2) {
			const m = volta[k];
			const u = .34 + .42 * hash(k, 5);
			casa.push(...R.f([
				fu,
				[
					mix(fu[0], m[0], u),
					mix(fu[1], m[1], u),
					mix(fu[2], m[2], u)
				],
				[
					mix(fu[0], volta[(k + 1) % n][0], u * .7),
					mix(fu[1], volta[(k + 1) % n][1], u * .7),
					mix(fu[2], volta[(k + 1) % n][2], u * .7)
				]
			], .55 * Math.min(1, fr * 2), 7));
		}
		casa.push(...R.r([...volta, volta[0]], { e: perto ? .85 : .55 }));
		const den = volta.map((m) => [
			mix(m[0], fu[0], .13),
			mix(m[1], fu[1], .13),
			mix(m[2], fu[2], .13)
		]);
		casa.push(...R.r([...den, den[0]], {
			fino: true,
			t: 1
		}));
	}
	return casa;
};
const SOL_DIA = [.85, -.5];
const cidade3d = (t, c, b = -99, o = {}) => {
	ERA = o.era ?? 0;
	const R = new Risco(c);
	const dia = R.dia = !!o.dia;
	R.sombra = o.naSombra;
	const L = R.L;
	const susto = b >= 0 ? salta(b, .25, .6) : 0;
	const vt = (x) => b >= .2 ? -1.1 * Math.exp(-(b - .2) * 1.5) + .15 : vento$1(t, x);
	const fundo = [];
	const mo = [];
	for (let k = 0; k <= 24; k++) mo.push([
		-190 + k * 16,
		9 + 9 * Math.sin(k * .9) + 5 * Math.sin(k * 2.1),
		260
	]);
	fundo.push(...R.r(mo, {
		t: 4,
		c: true
	}));
	const s = DADO.s;
	fundo.push(...o.casa ? o.casa(R) : casaDado3d(R, o));
	if ((o.dano ?? 0) >= 1 && !o.mini) for (const [px, pz, r, sd] of [
		[
			5,
			112,
			7,
			71
		],
		[
			-4,
			107,
			3.6,
			72
		],
		[
			16,
			108,
			2.6,
			73
		]
	]) {
		const q = L.ponto([
			px,
			r * .35,
			pz
		]);
		if (q && q.z > 8) fundo.push(...caco(q.x, q.y, r * q.k, .5 + sd, sd));
	}
	const chao = [];
	chao.push(...R.f([
		[
			-90,
			0,
			113
		],
		[
			90,
			0,
			113
		],
		[
			90,
			0,
			-3
		],
		[
			-90,
			0,
			-3
		]
	], 0));
	if (dia) {
		chao.push(...R.f([
			[
				-90,
				0,
				113
			],
			[
				90,
				0,
				113
			],
			[
				90,
				0,
				-3
			],
			[
				-90,
				0,
				-3
			]
		], .2, 4), ...R.f([
			[
				-9.8,
				0,
				32
			],
			[
				9.8,
				0,
				32
			],
			[
				9.8,
				0,
				-3
			],
			[
				-9.8,
				0,
				-3
			]
		], .2, 5));
		chao.push(...sombra3d(R, [
			[-9.8, 33],
			[-6.6, 31.2],
			[-6.6, 20],
			[-5.9, 19.6],
			[-5.9, 12],
			[-6.8, 11.6],
			[-6.8, 8.7],
			[-3.6, 8.5],
			[-1.9, 7],
			[-1.9, .2],
			[-4, -2.5],
			[-9.8, -2.5]
		]));
		chao.push(...sombra3d(R, [
			[-8.4, 74],
			[-5.4, 72],
			[-5.4, 33.5],
			[-8.4, 33.5]
		]));
	}
	for (let z = -2; z <= 32; z += 3.4) chao.push(...R.r([[
		-9.6,
		0,
		z
	], [
		9.6,
		0,
		z
	]], {
		fino: true,
		t: 4
	}));
	for (let x = -9.6; x <= 9.7; x += 3.2) chao.push(...R.r([[
		x,
		0,
		-2
	], [
		x,
		0,
		32
	]], {
		fino: true,
		t: 4
	}));
	for (let z = 36; z <= 72; z += 4) chao.push(...R.r([[
		-8.2,
		0,
		z
	], [
		3.4,
		0,
		z
	]], {
		fino: true,
		t: 4
	}));
	const agua = [
		[
			9.8,
			.01,
			CANAL.z - .8
		],
		[
			CANAL.x0,
			.01,
			CANAL.z - .8
		],
		[
			CANAL.x0,
			.01,
			74
		],
		[
			CANAL.x1,
			.01,
			74
		],
		[
			CANAL.x1,
			.01,
			CANAL.z + .8
		],
		[
			9.8,
			.01,
			CANAL.z + .8
		]
	];
	chao.push(...R.f(agua, 0), ...R.f(agua, .2, 4));
	chao.push(...R.r([
		[
			9.8,
			.02,
			CANAL.z - .8
		],
		[
			CANAL.x0,
			.02,
			CANAL.z - .8
		],
		[
			CANAL.x0,
			.02,
			74
		]
	], { t: 1 }), ...R.r([
		[
			9.8,
			.02,
			CANAL.z + .8
		],
		[
			CANAL.x1,
			.02,
			CANAL.z + .8
		],
		[
			CANAL.x1,
			.02,
			74
		]
	], { t: 1 }));
	const w = rnd(311);
	for (let k = 0; k < 46 * Math.max(0, 1 - ERA * 1.25); k++) {
		const u = (w() * 72 + t * 3.2) % 72;
		const l = w() * 1.2 - .6;
		const at = (q) => q < 9 ? [
			9.6 - q,
			.03,
			CANAL.z + l
		] : [
			.5 + l,
			.03,
			CANAL.z + (q - 9)
		];
		chao.push(...R.r([at(u), at(u + .5 + w() * .8)], {
			fino: true,
			t: 2
		}));
	}
	if (!dia) for (let k = 0; k < 12 * Math.max(0, 1 - ERA * 1.8); k++) {
		const z = CANAL.z + 1.4 + k * 2.6;
		const x = CANAL.x0 + .2 + (k * .37 + .07 * Math.sin(t * 3 + k)) % 1 * 1.1;
		chao.push(...R.r([
			[
				x,
				.035,
				z
			],
			[
				x + .12 * Math.sin(t * 5 + k),
				.035,
				z + .7
			],
			[
				x,
				.035,
				z + 1.3
			]
		], {
			fino: true,
			t: 6
		}));
	}
	if (o.naSombra) {
		const [zf, xa, xb, y] = o.naSombra;
		chao.push(...R.f([
			[
				-34,
				.02,
				-20
			],
			[
				40,
				.02,
				-20
			],
			[
				40,
				.02,
				112
			],
			[
				-34,
				.02,
				112
			]
		], .34, 0));
		if (zf < 111) {
			const f = (h) => [
				[
					xa,
					h,
					zf
				],
				[
					xb,
					h,
					zf
				],
				[
					Math.max(xb, 44),
					h,
					114
				],
				[
					Math.min(xa, -4),
					h,
					114
				]
			];
			chao.push(...R.f(f(.02), .9).map((q) => ({
				...q,
				x: true
			})));
			for (let x = Math.max(-13, xa); x < Math.min(12, xb); x += 1.1) chao.push(...R.r([[
				x,
				.03,
				zf
			], [
				x + .12 * (74 - zf),
				.03,
				Math.max(zf, 74)
			]], {
				fino: true,
				t: 4
			}));
			if (y > .1) {
				const q = f(y);
				R.bota(R.dist((xa + xb) / 2, y, zf) - 16, [...R.f(q, .78).map((v) => ({
					...v,
					x: true
				})), ...R.r([
					q[3],
					q[0],
					q[1],
					q[2]
				], { e: .8 })], true);
			} else chao.push(...R.r([
				f(.03)[3],
				f(.03)[0],
				f(.03)[1],
				f(.03)[2]
			], { t: 5 }));
		}
	}
	for (const [x, z, lw, ld, y0, h0] of BLOCOS) {
		const seed = Math.round(x * 13 + z * 7);
		const quando = .42 + .5 * hash(seed * 5 + 1, seed + 9);
		const cai = Math.abs(seed) % 3 === 0 ? cl((ERA - quando) / .03) : 0;
		const h = h0 * (1 - cai * (.35 + .35 * hash(seed + 2, seed * 3)));
		const d = R.dist(x + lw / 2, h * .5, z + ld / 2);
		if (z + ld < c.p[2] + .3) continue;
		const p = L.cam([
			x + lw / 2,
			h / 2,
			z + ld / 2
		]);
		if (p[2] < -4 || Math.abs(p[0]) > p[2] * 1.05 + 9) continue;
		const andares = Math.max(1, Math.round(h / 3.6));
		const i = R.caixa(x, y0, z, x + lw, y0 + h, z + ld, {
			to: .24,
			na: (f, at, wd) => {
				const o = [];
				for (let n = 0; n < andares; n++) {
					o.push(...fachada(R, seed + n, y0 + n * h / andares, h / andares, d, n === 0)(f, at, wd));
					if (n && d < 60) o.push(...R.r([at(0, y0 + n * h / andares), at(1, y0 + n * h / andares)], { fino: true }));
				}
				return o;
			}
		});
		if (cai > 0 && d < 75) {
			const q = rnd(seed * 19 + 3);
			const be = [];
			for (let k = 0; k <= 9; k++) be.push([
				x + lw * k / 9,
				y0 + h + q() * 1.5 * cai,
				z
			]);
			const cb = [
				[
					x,
					y0 + h - .1,
					z
				],
				...be,
				[
					x + lw,
					y0 + h - .1,
					z
				]
			];
			i.push(...R.f(cb, 0), ...R.f(cb, .16, 5), ...R.r(be));
			for (let k = 0; k < 7; k++) {
				const a = x + q() * lw;
				const l = .3 + q() * .7;
				if (y0 < .1 && d < 50) i.push(...R.f([
					[
						a,
						0,
						z - .4 - q()
					],
					[
						a + l * .4,
						l * .8,
						z - .5
					],
					[
						a + l,
						0,
						z - .4
					]
				], .5, 5));
			}
		}
		const g = seed * 2654435761 >>> 0;
		if (d < 62 && g % 5 === 0 && !sumiu(seed + 40)) for (const k of [0, .42]) i.push(...R.r([[
			x + .5 + k,
			y0 + h,
			z + .4
		], [
			x + .6 + k,
			y0 + h + 2,
			z + 1.6
		]], { fino: true }));
		R.bota(d, i, false, [x, z + ld / 2]);
		if (d < 58 && g % 4 === 1 && c.p[1] > 4 && !sumiu(seed + 77)) gente3d(R, x + lw * .5, y0 + h, z + .9, 1.6, b >= 0 ? mistura(EM_PE, ABAIXA(-1), susto) : {
			...EM_PE,
			bd: [20 + 60 * de(Math.sin(t * 1.4 + seed), 0, 1), 60 + 90 * de(Math.sin(t * 1.4 + seed), 0, 1)]
		}, {
			saia: .22,
			listras: 1
		}, vt(x));
	}
	if (!o.semVaral) for (const [xa, ya, za, xb, yb, zb] of [
		[
			-8.4,
			5,
			36,
			3.6,
			5.6,
			36.5
		],
		[
			-8.4,
			6.4,
			47,
			3.6,
			5.8,
			47
		],
		[
			-9.8,
			6.8,
			20,
			-9.8,
			6.4,
			31
		]
	]) {
		const i = [];
		const at = (u) => [
			mix(xa, xb, u),
			mix(ya, yb, u) - 1.1 * Math.sin(u * Math.PI),
			mix(za, zb, u)
		];
		i.push(...R.r([
			0,
			.25,
			.5,
			.75,
			1
		].map(at), {
			fino: true,
			c: true
		}));
		for (let k = 0; k < 6; k++) {
			if (sumiu(k * 13 + Math.round(za))) continue;
			const u0 = .1 + k * .14;
			const q = at(u0);
			const q2 = at(u0 + .09);
			const ras = ERA * .75 * hash(k + 3, Math.round(za));
			const bl = .35 * Math.sin(t * 2.7 + k * 1.3) + (b >= .2 ? -1.2 * Math.exp(-(b - .2) * 1.6) : 0);
			const pano = [
				q,
				q2,
				[
					q2[0] + bl * .4,
					q2[1] - 1.25 * (1 - ras),
					q2[2] - bl
				],
				[
					q[0] + bl * .4,
					q[1] - (1.1 + k % 2 * .4) * (1 - ras * .5),
					q[2] - bl
				]
			];
			i.push(...R.f(pano, 0), ...R.f(pano, k % 2 ? .5 : .25), ...R.r([...pano, pano[0]], { fino: true }));
		}
		R.bota(R.dist((xa + xb) / 2, 5, (za + zb) / 2), i, false, [0, (za + zb) / 2]);
	}
	for (const [x, z, lw, ld, k] of [
		[
			5,
			15,
			4.5,
			6,
			1
		],
		[
			5,
			22,
			4.5,
			5.5,
			2
		],
		[
			-9.5,
			2,
			5.5,
			6.5,
			3
		]
	]) for (const p of [0, 1]) R.bota(R.dist(x + lw / 2, 1.2, z + ld * (.25 + p * .5)), R.caixa(x, 0, z + p * ld / 2, x + lw, 2.7, z + (p + 1) * ld / 2, { na: fachada(R, k * 31 + p, 0, 2.7, R.dist(x, 1, z), true) }), false, [x, z + ld * (.25 + p * .5)]);
	{
		const x = -5.5;
		const z = 19;
		const mudo = ERA > .3 || !!o.sinoQuieto;
		const a = b >= .2 ? 24 * Math.sin((b - .2) * 7) * Math.exp(-(b - .2) * .8) : mudo ? 2.5 * Math.sin(t * 1.1) : 17 * Math.sin(t * 2.6);
		const i = [];
		for (const l of [-1.15, 1.15]) i.push(...R.caixa(x + l - .22, 0, 18.78, x + l + .22, 3.7, 19.22, { fr: .3 }));
		i.push(...R.caixa(-7.1, 3.7, 18.72, -3.9, 4.1, 19.28, { fr: .3 }));
		const g = (px, py) => [
			x + px * Math.cos(a * G$5) - py * Math.sin(a * G$5),
			3.65 + px * Math.sin(a * G$5) + py * Math.cos(a * G$5),
			z
		];
		const boca = [
			[-.18, -.15],
			[-.36, -.45],
			[-.46, -1.1],
			[-.7, -1.5],
			[.7, -1.5],
			[.46, -1.1],
			[.36, -.45],
			[.18, -.15]
		].map(([m, n]) => g(m, n));
		const ba = -a * 1.5;
		i.push(...R.f(boca, 0), ...R.f(boca, .7), ...R.r([...boca, boca[0]]), ...R.r([g(-.52, -1.22), g(.52, -1.22)], { apaga: true }));
		const semBadalo = ERA > .62;
		if (!semBadalo) i.push(...R.r([g(0, -1.3), g(Math.sin(ba * G$5) * .5, -1.95)], { e: .4 }));
		const q = semBadalo ? L.ponto([
			-5.1,
			.12,
			18.7
		]) : L.ponto(g(Math.sin(ba * G$5) * .52, -2));
		if (q) i.push({ dot: [
			q.x,
			q.y,
			.14 * q.k
		] });
		if (Math.abs(a) > 11) for (const l of [-1, 1]) for (const r of [1.7, 2.3]) i.push(...R.r([
			.5,
			.2,
			-.1,
			-.4
		].map((v) => [
			x + l * Math.cos(v) * r,
			2.6 + Math.sin(v) * r,
			z
		]), {
			fino: true,
			c: true
		}));
		R.bota(R.dist(x, 2, z), [...i], false, [x, z]);
		const lv = (d) => [
			x - d * Math.cos(a * .8 * G$5),
			4.3 - d * Math.sin(a * .8 * G$5),
			z
		];
		i.length = 0;
		i.push(...R.r([lv(-.45), lv(2.15)], {
			e: 1.3,
			apaga: true
		}), ...R.r([lv(-.45), lv(2.15)], { e: .7 }), ...R.r([[
			x,
			4.1,
			z
		], [
			x,
			4.3,
			z
		]], { e: .6 }));
		const po = lv(2.12);
		const cx = -7.6;
		const desce = (po[1] - 4.28) * 1.15;
		const pega = (q) => [
			mix(po[0], cx, Math.min(1, (po[1] - q) / 1.6)),
			q,
			18.95
		];
		if (!mudo) {
			const my = 1.62 + desce * .8;
			const co = [
				po,
				pega(my + 1.2),
				pega(my),
				pega(my - .7),
				[
					cx + .12 * Math.sin(t * 2.6 + 1),
					.06,
					18.95
				]
			];
			i.push(...R.r(co, {
				c: true,
				e: 1.15,
				apaga: true
			}), ...R.r(co, {
				c: true,
				e: .42,
				t: 2
			}), ...R.r([
				[
					-7.739999999999999,
					.05,
					18.9
				],
				[
					cx,
					.1,
					18.8
				],
				[
					-7.3999999999999995,
					.05,
					18.9
				]
			], {
				c: true,
				fino: true
			}));
			const m1 = L.ponto(pega(my + .13));
			const m2 = L.ponto(pega(my - .13));
			const ag = cl(.5 - desce * .7);
			if (m1 && m2) gente3d(R, -7.9399999999999995, 0, 18.88, 1.72, b >= 0 ? mistura(EM_PE, ABAIXA(-1), susto) : {
				le: [-10 - 20 * ag, -4 + 14 * ag],
				ld: [16 + 18 * ag, 4 - 22 * ag],
				be: [70, 120],
				bd: [80, 140],
				inc: 3 + 9 * ag,
				cab: -14 + 8 * ag
			}, {
				saia: .1,
				listras: 1,
				cabelo: "pano",
				rosto: 1,
				...b >= 0 ? {} : {
					pegaD: [m1.x, m1.y],
					pegaE: [m2.x, m2.y]
				}
			}, vt(cx));
		} else i.push(...R.r([
			po,
			pega(2.6),
			[
				cx + .08 * Math.sin(t),
				1.5,
				z
			]
		], {
			c: true,
			fino: true
		}));
		R.bota(R.dist(x, 2, z) - .05, i, false, [x, z]);
	}
	if (!o.semMesa) {
		const i = [
			...R.caixa(5.4, 0, 8.1, 5.7, .8, 8.9),
			...R.caixa(7.3, 0, 8.1, 7.6, .8, 8.9),
			...R.caixa(5.2, .8, 7.7, 7.8, .98, 9.3, {
				fr: .2,
				to: .5
			}),
			...ERA > .5 || dia ? [] : R.caixa(6.35, .98, 8.35, 6.7, 1.33, 8.7, {
				fr: .9,
				to: .7
			})
		];
		const pd = dia ? L.ponto([
			6.52,
			1.16,
			8.5
		]) : null;
		if (pd) i.push(...dado(pd.x, pd.y, .19 * pd.k, giro$1(-c.pitch + 6, -28)));
		R.bota(R.dist(6.5, .8, 8.5), i);
		for (const [x, z, l] of [
			[
				4.7,
				8.6,
				1
			],
			[
				8.3,
				8.4,
				-1
			],
			[
				6.4,
				9.9,
				1
			]
		]) if (!sumiu(x * 10)) gente3d(R, x, 0, z, 1.62, b >= 0 ? mistura({
			...EM_PE,
			inc: 5 * l
		}, ABAIXA(-1), susto) : {
			...EM_PE,
			inc: 6 * l + 1.5 * Math.sin(t + x),
			bd: [24 + 18 * Math.sin(t * 1.7 + x), 80],
			be: [-20, -8],
			cab: 5 * Math.sin(t * .9 + z)
		}, {
			saia: .25,
			listras: 2,
			cabelo: l > 0 ? dia ? "solto" : "coque" : "curto"
		}, vt(x));
	}
	R.bota(R.dist(.5, .2, 24), R.caixa(-1, .02, 23.2, 2, .24, 24.6, {
		fr: .4,
		to: .45
	}), false, [0, 24]);
	if (ERA > .3) {
		const q = rnd(616);
		for (let k = 0; k < 90; k++) {
			const x = -9.5 + q() * 19;
			const z = 0 + q() * 34;
			const h = (.25 + .75 * q()) * cl((ERA - .3) * 1.6 - q() * .5);
			if (h < .08 || x > CANAL.x0 - .2 && x < CANAL.x1 + .2 && z > CANAL.z) continue;
			const i = [];
			for (const a of [
				-1,
				0,
				1
			]) i.push(...R.r([
				[
					x + a * .06,
					0,
					z
				],
				[
					x + a * .16 + vt(x) * h * .4,
					h * .6,
					z
				],
				[
					x + a * .3 + (vt(x) + .08 * Math.sin(t * 3 + k)) * h,
					h * (1 - Math.abs(a) * .25),
					z
				]
			], {
				c: true,
				fino: true,
				t: 5
			}));
			R.o.push({
				d: R.dist(x, 0, z),
				i
			});
		}
	}
	for (const e of o.extra ?? []) gente3d(R, e.x, 0, e.z, e.h, e.p, e.r, vt(e.x));
	for (const [n, g] of (o.so ? [] : GENTE).entries()) {
		if (sumiu(n * 19 + 4)) continue;
		const len = Math.hypot(g.b[0] - g.a[0], g.b[1] - g.a[1]);
		const T = Math.min(t, b >= 0 ? t - b : t);
		const u = (g.f + T * g.v / len) % 2;
		const ida = u < 1;
		const k = ida ? u : 2 - u;
		const x = mix(g.a[0], g.b[0], k);
		const z = mix(g.a[1], g.b[1], k);
		const sx = (g.b[0] - g.a[0]) * (ida ? 1 : -1);
		const dir = Math.abs(sx) < .8 ? 1 : Math.sign(sx);
		const lado = cl(Math.abs(sx) / len + .35);
		const p = andando(T * g.v / (g.h * .42) * Math.PI * .62 + g.f * 9, dir, g.corre ?? 0);
		const m = {
			le: [p.le[0] * lado, p.le[1] * lado],
			ld: [p.ld[0] * lado, p.ld[1] * lado],
			be: p.be,
			bd: g.r.jarro ? [128, 188] : p.bd,
			inc: p.inc
		};
		gente3d(R, x, 0, z, g.h, b >= 0 ? mistura({ ...m }, ABAIXA(-1), susto) : m, {
			...g.r,
			jarro: g.r.jarro && b < .3,
			...dia && g.r.cabelo === "coque" ? { cabelo: "pano" } : {}
		}, vt(x));
	}
	if (!o.semFumaca) for (const [n, [x, y, z]] of [
		[
			-12,
			11.5,
			14
		],
		[
			13,
			11.2,
			20
		],
		[
			-15,
			9.6,
			41
		],
		[
			9,
			10.5,
			45
		],
		[
			-30,
			7,
			88
		],
		[
			6,
			6.6,
			92
		]
	].entries()) {
		if (sumiu(n * 23 + 61)) continue;
		const i = [];
		const e = [];
		const f = [];
		for (let k = 0; k <= 12; k++) {
			const u = k / 12;
			const m = x + Math.sin(u * 6.5 - t * 1.3 + z) * (.12 + .75 * u) + u * u * 5.5 * (.35 + vt(x));
			const p = L.ponto([
				m,
				y + u * 6.5,
				z
			]);
			if (!p || p.z < 6) break;
			const w = (.14 + .85 * u + .18 * Math.sin(u * 11 - t * 2 + n)) * p.k;
			e.push([p.x - w, p.y]);
			f.push([p.x + w, p.y]);
		}
		for (let k = 0; k + 1 < e.length; k++) i.push({
			f: [
				e[k],
				e[k + 1],
				f[k + 1],
				f[k]
			],
			k: .34 * (1 - k / e.length) ** 1.4,
			t: k > 5 ? 4 : 5,
			v: true
		});
		if (e.length > 3) i.push({
			p: e.slice(0, 6),
			c: true,
			fino: true,
			t: 5
		}, {
			p: f.slice(0, 5),
			c: true,
			fino: true,
			t: 4
		});
		R.o.push({
			d: R.dist(x, y, z),
			i
		});
	}
	o.mais?.(R);
	R.o.sort((m, n) => n.d - m.d);
	const pt = L.ponto(pontoCasa(0, 0, s)) ?? {
		x: 60,
		y: 10
	};
	return {
		cena: {
			...dia ? { dia: 1 } : {},
			g: [
				{
					i: [],
					ferve: 0
				},
				{
					i: fundo,
					ferve: 3,
					treme: .08
				},
				{
					i: chao,
					ferve: 0,
					treme: 0
				},
				{
					i: R.o.flatMap((q) => q.i),
					ferve: 2,
					treme: .07
				}
			]
		},
		canto: {
			x: pt.x,
			y: pt.y
		},
		L
	};
};
const sombra3d = (R, p, y = .01, passo = .62) => {
	const i = R.f(p.map(([x, z]) => [
		x,
		y,
		z
	]), 0);
	const [ux, uz] = SOL_DIA;
	const n = Math.hypot(ux, uz);
	const at = ([x, z]) => [(x * uz - z * ux) / n, (x * ux + z * uz) / n];
	const q = p.map(at);
	const lo = Math.min(...q.map((m) => m[0]));
	const hi = Math.max(...q.map((m) => m[0]));
	for (let a = Math.ceil(lo / passo) * passo; a < hi; a += passo) {
		const c = [];
		for (let k = 0, j = q.length - 1; k < q.length; j = k++) if (q[k][0] > a !== q[j][0] > a) c.push(q[k][1] + (a - q[k][0]) / (q[j][0] - q[k][0]) * (q[j][1] - q[k][1]));
		c.sort((m, w) => m - w);
		for (let k = 0; k + 1 < c.length; k += 2) i.push(...R.r([c[k], c[k + 1]].map((b) => [
			(a * uz + b * ux) / n,
			y,
			(-a * ux + b * uz) / n
		]), {
			fino: true,
			t: 4
		}));
	}
	return i;
};
const sombraDe = (R, x, y, z, h, l) => {
	const [ux, uz] = SOL_DIA;
	const i = [];
	const p = [
		[
			x - l * .6,
			y,
			z
		],
		[
			x + l * .6,
			y,
			z - l * .5
		],
		[
			x + ux * h * .8 + l * .7,
			y,
			z + uz * h * .8
		],
		[
			x + ux * h,
			y,
			z + uz * h
		],
		[
			x + ux * h * .8 - l * .7,
			y,
			z + uz * h * .8
		]
	];
	i.push(...R.f(p, 0));
	for (const k of [
		-.55,
		0,
		.55
	]) i.push(...R.r([[
		x + k * l,
		y,
		z - k * l * .4
	], [
		x + ux * h * .9 + k * l,
		y,
		z + uz * h * .9
	]], {
		fino: true,
		t: 4
	}));
	return i;
};
function gente3d(R, x, y, z, h, p, r, v) {
	const q = R.L.ponto([
		x,
		y,
		z
	]);
	if (!q || q.z < 4 || Math.abs(q.x - 60) > 75) return;
	const d = R.dist(x, y + .8, z);
	const a = h * q.k;
	if (a < 1.5) return R.bota(d, [{ p: [[q.x, q.y], [q.x, q.y - a * .75]] }, { dot: [
		q.x,
		q.y - a * .9,
		.2
	] }], false, [x, z]);
	if (R.dia) {
		const s = sombraDe(R, x, y, z, h, h * .13);
		return R.bota(d, [...R.naSombra([x, z]) ? [] : s, ...figura(q.x, q.y, a, p, {
			...r,
			vento: v
		})], false, [x, z]);
	}
	R.bota(d, [{
		f: [
			[q.x - a * .16, q.y],
			[q.x + a * .16, q.y],
			[q.x + a * .34, q.y + a * .07],
			[q.x - a * .05, q.y + a * .07]
		],
		k: .35,
		t: 4
	}, ...figura(q.x, q.y, a, p, {
		...r,
		vento: v
	})]);
}
const com = (c, i) => (c.g[0].i = i, c);
const doAlto = (t) => {
	const u = suave(t / 7.6) ** .8;
	const c = {
		p: [
			mix(-20, -1.2, u),
			mix(58, 11.5, u),
			mix(-44, -7.5, u)
		],
		yaw: mix(13, 2, u),
		pitch: mix(-17, -6.5, u),
		f: mix(56, 60, u)
	};
	return com(cidade3d(t, c).cena, [...ceu(t, {
		ate: 40,
		anda: .4
	}), ...nuvens(t, {
		k: de(u, .05, .5),
		sobe: mix(14, 0, u)
	})]);
};
const naPraca = (t) => {
	const u = t / 5.2;
	const c = {
		p: [
			mix(-2.7, -3.1, suave(u)),
			1.75 + .03 * Math.sin(t * 5),
			mix(8.8, 13, u)
		],
		yaw: mix(6, -7, suave(u)),
		pitch: mix(6.5, 7.5, u),
		f: 58
	};
	return com(cidade3d(t + 11, c).cena, [...ceu(t + 7, {
		ate: 40,
		anda: .4,
		esc: 1.2
	}), ...nuvens(t + 20)]);
};
const aMesa = (t, _passo = 0, o = {}) => {
	const falta = o.falta ?? [
		0,
		0,
		0
	];
	const vela = o.vela ?? 1;
	const era = o.era ?? 0;
	const i = [];
	const v = .05 * Math.sin(t * 2);
	const par = [];
	for (let k = -5; k < 9; k++) par.push({
		p: [[-4, 6 + k * 5.4], [124, 6 + k * 5.4]],
		fino: true,
		t: 4
	});
	const q = rnd(44);
	for (let k = -5; k < 9; k++) for (let x = -3 + q() * 9; x < 124; x += 9 + q() * 7) par.push({
		p: [[x, 6 + k * 5.4], [x, 11.4 + k * 5.4]],
		fino: true,
		t: 4
	});
	const jan = [
		[48, 24],
		[48, 11],
		[50.5, 7.4],
		[60, 5.4],
		[69.5, 7.4],
		[72, 11],
		[72, 24]
	];
	par.push({
		f: jan,
		k: 0
	});
	const cé = (o.ceu ?? ceu(t, {
		ate: 23,
		anda: .6,
		esc: 1.3
	})).filter((s) => {
		const x = "dot" in s ? s.dot[0] : "p" in s ? s.p[0][0] : 0;
		const y = "dot" in s ? s.dot[1] : "p" in s ? s.p[0][1] : 0;
		return x > 50 && x < 70 && y > 9 && (!("p" in s) || s.p.every(([a, b]) => a > 49 && a < 71 && b > 8 && b < 24));
	});
	const br = o.falta ? 0 : de(t, 1.9, 2.5);
	par.push(...cé);
	if (!o.falta) par.push({ dot: [
		54 + br * 2.4,
		11.5 + br * .5,
		.3 + .5 * br
	] });
	if (br > 0) for (const a of [
		0,
		1,
		2,
		3
	]) par.push({
		p: [[54 + br * 2.4, 11.5 + br * .5], [54 + br * 2.4 + Math.cos(a * TAU$10 / 4) * br * (2 + Math.sin(t * 20)), 11.5 + br * .5 + Math.sin(a * TAU$10 / 4) * br * (2 + Math.sin(t * 20))]],
		fino: true
	});
	par.push({
		p: jan,
		e: .7
	}, {
		p: [[46, 24], [74, 24]],
		e: .9
	});
	par.push({
		p: [[84, 15], [110, 15]],
		e: .7
	});
	for (const [x, w, h] of [
		[
			88,
			2.6,
			6
		],
		[
			95,
			1.8,
			4
		],
		[
			101,
			2.9,
			5
		],
		[
			107,
			1.7,
			7
		]
	]) {
		const b = [
			[x - w * .4, 14.7],
			[x - w, 14.7 - h * .45],
			[x - w * .35, 14.7 - h * .85],
			[x - w * .55, 14.7 - h],
			[x + w * .55, 14.7 - h],
			[x + w * .35, 14.7 - h * .85],
			[x + w, 14.7 - h * .45],
			[x + w * .4, 14.7]
		];
		par.push({
			f: b,
			k: 0
		}, {
			f: b,
			k: .35,
			t: 0
		}, { p: [...b, b[0]] }, {
			p: [
				[x - w * .9, 14.7 - h * .5],
				[x, 14.7 - h * .42],
				[x + w * .9, 14.7 - h * .5]
			],
			apaga: true,
			fino: true
		});
	}
	const pano = [
		[12, 8],
		[30, 8],
		[29.5 + v * 8, 26],
		[21, 24.5 + v * 10],
		[12.5 + v * 8, 26.5]
	];
	par.push({
		f: pano,
		k: 0
	}, {
		f: pano,
		k: .3,
		t: 0
	}, {
		p: [[10, 8], [32, 8]],
		e: .6
	});
	for (let k = 0; k < 3; k++) par.push({
		p: Array.from({ length: 13 }, (_, n) => [12.6 + n * 1.42, 12 + k * 4.2 + (n % 2 ? 1.4 : 0)]),
		apaga: true,
		e: .45
	});
	const lz = .24 + .03 * Math.sin(t * 9) + .02 * Math.sin(t * 23);
	if (vela > .05) par.push({
		f: roda(60, 31, 34, 24, 13),
		k: lz * .55 * vela,
		t: 4,
		v: true
	});
	const vira = o.falta ? 0 : de(t, 2.3, 2.9);
	const cr = figura(60, 53, 38, {
		...EM_PE,
		be: [mix(-34, -30, vira), mix(-14 + 22 * Math.sin(t * 3.4), -10, vira)],
		bd: [mix(38, 60, vira), mix(12, 172, vira)],
		inc: 2 * Math.sin(t * 2.2) - 4 * vira,
		cab: 7 * Math.sin(t * 2.2) - 15 * vira
	}, {
		crianca: true,
		saia: .1,
		listras: 1,
		vento: v,
		rosto: vira > .5 ? 2 : 0
	});
	const susto = de(falta[0], .02, .2);
	const cai = de(falta[0], .7, 1.9);
	const come = (f) => {
		const c = ((t + f) / 2.7 % 1 + 1) % 1;
		return c < .24 ? 0 : c < .46 ? suave((c - .24) / .22) : c < .66 ? 1 : 1 - suave((c - .66) / .24);
	};
	const parou = Math.min(1, susto);
	const mE = mix(come(.5), .45, parou);
	const mD = mix(come(1.9), .6, parou);
	const mast = (m, f) => (m > .8 ? 1.6 * Math.sin((t + f) * 13) : 0) * (1 - parou);
	const maoE = [
		mix(mix(41.5, 35, mE), 45, cai),
		mix(mix(37, 12.6, mE) - 5 * Math.sin(mE * Math.PI), 37.6, cai),
		-1
	];
	const maoD = [
		mix(mix(78.5, 85, mD), 75, cai),
		mix(mix(37, 12.2, mD) - 5 * Math.sin(mD * Math.PI), 37.6, cai),
		1
	];
	const hE = [];
	const hD = [];
	const e = figura(27, 57, 52, {
		...EM_PE,
		be: [28 + 3 * Math.sin(t * 1.3), 72 + 5 * Math.sin(t * 1.3)],
		bd: [38, 86],
		inc: 9 - 5 * mE + 4 * cai,
		cab: 4 + 9 * mE * (1 - parou) + 8 * (1 - mE) * (1 - parou) + mast(mE, 0) + 5 * susto
	}, {
		saia: .12,
		listras: 2,
		cabelo: "coque",
		vento: v,
		rosto: 1,
		pegaD: maoE
	}, hE);
	const d = figura(93, 57, 53, {
		...EM_PE,
		be: [-36, -80],
		bd: [-28 - 3 * Math.sin(t * 1.1 + 2), -72 - 5 * Math.sin(t * 1.1 + 2)],
		inc: -9 + 5 * mD - 4 * cai,
		cab: -3 - 9 * mD * (1 - parou) - 8 * (1 - mD) * (1 - parou) - 5 * de(t, 2.6, 3.1) * (1 - parou) - mast(mD, 1) - 5 * susto
	}, {
		saia: .12,
		listras: 1,
		cabelo: "curto",
		vento: v,
		rosto: -1,
		pegaE: maoD
	}, hD);
	const pao = (p, l) => [{
		f: roda(p[0] + l * 1.6, p[1] + .6, 1.7, 9, 1.2),
		k: 0
	}, {
		f: roda(p[0] + l * 1.6, p[1] + .6, 1.35, 9, .9),
		k: .9,
		t: 0
	}];
	if (cai < .8) {
		e.push(...pao(hE[1] ?? maoE, mix(1, -1, mE)));
		d.push(...pao(hD[0] ?? maoD, mix(-1, 1, mD)));
	}
	if (falta[0] <= 0) i.push(...cr);
	else i.push(...desfaz(60, 53, 38, 5, falta[0], 420));
	const ta = [
		[33, 37.5],
		[87, 37.5],
		[92, 42.5],
		[28, 42.5]
	];
	const mesa = [
		{
			f: ta,
			k: 0
		},
		{
			f: ta,
			k: .5
		},
		{
			p: [...ta, ta[0]],
			e: .7
		},
		{
			f: [
				[28, 42.5],
				[92, 42.5],
				[92, 45],
				[28, 45]
			],
			k: 0
		},
		{
			f: [
				[28, 42.5],
				[92, 42.5],
				[92, 45],
				[28, 45]
			],
			k: .16,
			t: 4
		},
		{
			p: [
				[28, 42.5],
				[28, 45],
				[92, 45],
				[92, 42.5]
			],
			e: .6
		}
	];
	mesa.push({
		p: Array.from({ length: 41 }, (_, n) => [28.6 + n * 1.57, n % 2 ? 44.4 : 43]),
		fino: true
	});
	for (const [x, y] of [
		[41, 40.4],
		[60, 39.6],
		[79, 40.4]
	]) {
		const b = [
			[x - 3.2, y - 1.6],
			[x + 3.2, y - 1.6],
			[x + 1.9, y + .7],
			[x - 1.9, y + .7]
		];
		mesa.push({
			f: roda(x, y + .7, 3.4, 14, .7),
			k: 0
		}, {
			f: b,
			k: 0
		}, {
			f: b,
			k: .9
		}, {
			p: roda(x, y - 1.6, 3.2, 14, .75),
			apaga: true
		}, {
			f: roda(x, y - 1.6, 2.7, 12, .5),
			k: .2,
			t: 4
		});
	}
	const fl = 1 + .18 * Math.sin(t * 17) + .1 * Math.sin(t * 29);
	mesa.push({
		f: [
			[68, 39.8],
			[73.5, 39.8],
			[72.6, 38],
			[68.6, 38]
		],
		k: 1
	});
	if (vela > .05) mesa.push({
		f: [
			[69.8, 37.8],
			[70.1 + .3 * Math.sin(t * 13), 37.8 - 3.4 * fl * vela],
			[71.4, 37.8]
		],
		k: 1,
		t: 6
	});
	else mesa.push({
		p: [
			0,
			1,
			2,
			3,
			4
		].map((k) => [70.6 + Math.sin(k * 1.4 - t * 3) * .5 * k * .5, 37.6 - k * 1.7]),
		c: true,
		fino: true,
		t: 5
	});
	mesa.push({
		f: roda(50.5, 39.6, 2.6, 12, 1.2),
		k: .75,
		t: 0
	}, {
		p: [[49, 38.9], [50, 40.2]],
		apaga: true
	}, {
		p: [[51, 38.7], [52, 40]],
		apaga: true
	});
	mesa.unshift({
		f: [
			[29, 44],
			[91, 44],
			[89, 62],
			[31, 62]
		],
		k: 0
	}, {
		f: [
			[29, 44],
			[91, 44],
			[89, 62],
			[31, 62]
		],
		k: .07,
		t: 4
	});
	for (const x of [31, 86]) mesa.push({
		f: [
			[x, 45],
			[x + 3, 45],
			[x + 2.6, 62],
			[x + .4, 62]
		],
		k: .4,
		t: 5
	}, { p: [[x, 45], [x + .4, 62]] }, { p: [[x + 3, 45], [x + 2.6, 62]] });
	for (let k = 0; k < 6; k++) {
		const x = 6 + k * 22;
		par.push({
			f: roda(x, -1.5, 2.1, 12),
			k: 0
		}, {
			f: roda(x, -1.5, 2.1, 12),
			k: .3,
			t: 5
		}, { p: roda(x, -1.5, 2.1, 12) }, {
			p: roda(x, -1.5, 1, 9),
			fino: true,
			t: 5
		});
	}
	const g = [
		{
			i: par,
			ferve: 0
		},
		{
			i,
			ferve: 2
		},
		{
			i: [...falta[1] <= 0 ? e : desfaz(27, 57, 52, 6, falta[1], 520), ...falta[2] <= 0 ? d : desfaz(93, 57, 53, 7, falta[2], 520)],
			ferve: 2
		},
		{
			i: mesa,
			ferve: 4
		}
	];
	if (era > 0) {
		const q2 = rnd(808);
		const x = [];
		for (const [a, b, l] of [
			[
				44,
				3,
				26
			],
			[
				82,
				-4,
				34
			],
			[
				104,
				15,
				20
			]
		]) {
			const p = [];
			for (let k = 0; k <= 8 * cl(era * 1.4); k++) p.push([a + (q2() - .5) * 3.6 + k * .5, b + l * k / 8]);
			if (p.length > 1) x.push({
				p,
				e: 1,
				apaga: true
			}, {
				p,
				e: .35
			});
		}
		for (const [a, b, dx] of [[
			14,
			-8,
			1
		], [
			106,
			-8,
			-1
		]]) for (let k = 0; k < 6 * cl(era * 1.3); k++) x.push({
			p: [[a, b], [a + dx * (4 + k * 3.4), b + 20 - k * 3]],
			fino: true,
			t: 5
		}, {
			p: [[a + dx * (2 + k * 1.4), b + 10 - k * 1.5], [a + dx * (4 + k * 1.9), b + 8.6 - k * 1.3]],
			fino: true,
			t: 5
		});
		for (let k = 0; k < 9 * era; k++) x.push({
			dot: [
				30 + q2() * 62,
				41.5 - q2() * 1.6,
				.4 + .4 * q2()
			],
			t: 5
		});
		const h = 5 * cl(era * 1.2 - .2);
		if (h > .3) x.push({
			f: [
				[47, 24.2],
				[52, 24.2 - h * .7],
				[58, 24.2 - h],
				[66, 24.2 - h * .6],
				[73, 24.2]
			],
			k: .5,
			t: 5
		}, {
			p: [
				[47, 24.2],
				[52, 24.2 - h * .7],
				[58, 24.2 - h],
				[66, 24.2 - h * .6],
				[73, 24.2]
			],
			c: true,
			fino: true
		});
		g.splice(1, 0, {
			i: x,
			ferve: 0
		});
	}
	for (const x of g) x.esc = [
		1.22 + .012 * t,
		60,
		16
	];
	return {
		g,
		luz: .02 + .015 * Math.sin(t * 7)
	};
};
// src/ui/conto/diaviva.ts
const TAU$9 = Math.PI * 2;
const sopro$2 = (t, x) => .2 + .16 * Math.sin(t * 2.6 - x * .1);
const MENINO = {
	crianca: true,
	saia: .08,
	listras: 1,
	cabelo: "curto",
	faixa: true
};
const VELHA = {
	saia: .27,
	listras: 3,
	cabelo: "coque"
};
const PAI = {
	saia: .1,
	listras: 2,
	cabelo: "curto"
};
const UM_A = {
	saia: .1,
	listras: 2,
	cabelo: "curto"
};
const UM_B = {
	saia: .24,
	listras: 1,
	cabelo: "solto"
};
const POVO$1 = [
	{
		saia: .24,
		listras: 2,
		cabelo: "pano"
	},
	{
		saia: .1,
		listras: 1,
		cabelo: "curto"
	},
	{
		saia: .23,
		listras: 2,
		cabelo: "solto"
	},
	{
		saia: .12,
		listras: 2,
		cabelo: "curto"
	}
];
const G$4 = Math.PI / 180;
const noQuadril = (x, y, h, p, o, maos) => {
	const k = o.crianca ? .88 : 1;
	const pe = (q) => .245 * h * k * Math.cos(q[0] * G$4) + .225 * h * k * Math.cos(q[1] * G$4);
	return figura(x, y + Math.max(pe(p.le), pe(p.ld)) + .026 * h, h, p, o, maos);
};
const sombraNoChao = (x, y, h, l = h * .1) => {
	const dx = h * .62;
	const dy = h * .13;
	const o = [{
		f: [
			[x - l, y - .3],
			[x + l, y - .3],
			[x + dx + l * .9, y + dy],
			[x + dx - l * .2, y + dy + .7],
			[x + dx - l, y + dy]
		],
		k: 0
	}];
	for (let k = -3; k <= 3; k++) o.push({
		p: [[x + k / 3 * l * .9, y - .1], [x + dx * .97 + k / 3 * l * .85, y + dy]],
		fino: true,
		t: 5
	});
	return o;
};
const chaoDia = (y) => [{
	f: [
		[-6, y],
		[126, y],
		[126, 64],
		[-6, 64]
	],
	k: .16,
	t: 5,
	v: true
}];
const longe$1 = (i, t = 5) => i.map((q) => q.t === void 0 || q.t < 4 && q.t >= -1 ? {
	...q,
	t
} : q);
const sol = (x, y, r, t) => {
	const o = [];
	const n = 16;
	for (let k = 0; k < n; k++) {
		const a = k / n * TAU$9 + .02 * Math.sin(t * 1.3);
		const l = r * (k % 2 ? 1.75 : 2.35) + .25 * Math.sin(t * 3 + k * 1.9);
		o.push({
			p: [[x + Math.cos(a) * r * 1.35, y + Math.sin(a) * r * 1.35], [x + Math.cos(a) * l, y + Math.sin(a) * l]],
			fino: k % 2 === 1,
			e: r * .13,
			t: 2
		});
	}
	o.push({
		f: roda(x, y, r, 22),
		k: 0
	}, {
		f: roda(x, y, r, 22),
		k: .72,
		t: 1
	}, {
		p: roda(x, y, r, 26),
		e: r * .15
	});
	return o;
};
const passaros = (t, x, y, n = 6, s = 1.5, v = 5) => {
	const o = [];
	const q = rnd(Math.round(x * 7 + y * 3) + 9);
	for (let k = 0; k < n; k++) {
		const px = x + t * v + (k % 2 ? -1 : 1) * Math.ceil(k / 2) * s * 2.1 + q() * 1.5;
		const py = y + Math.ceil(k / 2) * s * .9 + .7 * Math.sin(t * 1.3 + k) + q();
		const a = Math.sin(t * 9 + k * 1.9 + q() * 2);
		const b = Math.sin(t * .9 + k * 2) > .45 ? .55 : a;
		const w = s * (.85 + .3 * q());
		o.push({
			p: [
				[px - w, py - b * w * .55 + .2],
				[px - w * .45, py - w * .28 - b * w * .25],
				[px, py],
				[px + w * .45, py - w * .28 - b * w * .25],
				[px + w, py - b * w * .55 + .2]
			],
			c: true,
			t: 2,
			fino: s < 1.2
		});
	}
	return o;
};
const ceuDia = (t, o = {}) => [
	...o.sol ? sol(...o.sol, t) : [],
	...nuvens(t + 62),
	...(o.passaros ?? []).flatMap(([x, y, n, s, v]) => passaros(t, x, y, n, s, v))
];
const PERFIL = [
	[-66, 0],
	[-52, 5],
	[-44, 13],
	[-36, 25],
	[-27, 31.5],
	[-17, 40],
	[-6, 43],
	[4, 41.5],
	[13, 40],
	[21, 32],
	[32, 26.5],
	[42, 14],
	[52, 6.5],
	[68, 0]
];
const doMorro = (R, dx, y) => {
	const a = Math.atan2(DADO.x - R.c.p[0], DADO.z - R.c.p[2]);
	return [
		DADO.x + dx * Math.cos(a),
		y,
		DADO.z - dx * Math.sin(a)
	];
};
const larg$1 = (y, l) => {
	const p = l < 0 ? PERFIL.slice(0, 7) : PERFIL.slice(6).reverse();
	for (let k = 0; k + 1 < p.length; k++) if (y >= p[k][1] && y <= p[k + 1][1]) return mix(p[k][0], p[k + 1][0], (y - p[k][1]) / (p[k + 1][1] - p[k][1]));
	return 0;
};
const morro = (R) => {
	const at = (dx, y) => doMorro(R, dx, y);
	const o = [];
	const per = PERFIL.map(([a, b]) => at(a, b));
	o.push(...R.f(per, 0), ...R.f(per, .2, 5));
	o.push(...R.f([
		...PERFIL.slice(0, 8).map(([a, b]) => at(a, b)),
		at(-3, 31),
		at(-13, 18),
		at(-16, 0)
	], .3, 0));
	for (const u of [
		-.72,
		-.4,
		-.1,
		.2,
		.46,
		.7,
		.88
	]) {
		const l = [];
		for (let k = 0; k <= 7; k++) {
			const y = 39.5 * (1 - k / 7 * (.62 + .3 * hash(Math.round(u * 50), 3)));
			l.push(at(larg$1(y, u) * Math.abs(u) + 1.5 * Math.sin(k * 1.7 + u * 9), y));
		}
		o.push(...R.r(l, {
			c: true,
			fino: true,
			t: u > .1 ? 5 : 1
		}));
	}
	for (let k = 0; k < 13; k++) {
		const y = 4 + k * 2.6;
		const x = larg$1(y, 1);
		o.push(...R.r([at(x * .94, y), at(x * .94 - 9 - 3 * hash(k, 5), y - 4)], {
			fino: true,
			t: 5
		}));
	}
	const q = rnd(515);
	for (let k = 0; k < 26; k++) {
		const y = 3 + q() * 34;
		const x = mix(larg$1(y, -1), larg$1(y, 1), .08 + .84 * q());
		o.push(...R.r([
			at(x - 1, y + 1.3),
			at(x, y),
			at(x + .2, y + 1.7)
		], {
			fino: true,
			t: 1
		}), ...R.r([at(x, y), at(x + 1.2, y + 1.2)], {
			fino: true,
			t: 1
		}));
	}
	o.push(...R.r(per, {
		c: true,
		e: .6
	}));
	return o;
};
const cidadeDia = (t, c, o = {}) => {
	const q = cidade3d(t, c, -99, {
		dia: true,
		sinoQuieto: true,
		casa: morro,
		...o
	});
	q.cena.g[0].i = o.ceu ?? ceuDia(t + 40, {
		sol: [
			28,
			5.5,
			4
		],
		passaros: [[
			72,
			9,
			6,
			1.5,
			2.2
		]]
	});
	return q;
};
const poe$1 = (R, x, y, z, f, perto = 0) => {
	const q = R.L.ponto([
		x,
		y,
		z
	]);
	if (!q || q.z < 2 || q.x < -30 || q.x > 150) return;
	R.bota(R.dist(x, y + .8, z) - perto, f(q.x, q.y, q.k));
};
const balde = (x, y, s) => {
	const f = [
		[x - s, y],
		[x + s, y],
		[x + s * .75, y + s * 1.7],
		[x - s * .75, y + s * 1.7]
	];
	return [
		{
			f,
			k: 0
		},
		{
			f,
			k: .55,
			t: 1
		},
		{ p: [...f, f[0]] },
		{
			p: [[x - s * .9, y + s * .7], [x + s * .9, y + s * .7]],
			apaga: true,
			fino: true
		},
		{
			p: [
				[x - s, y],
				[x, y - s * 1.3],
				[x + s, y]
			],
			fino: true
		}
	];
};
const aguadeiro = (x, y, h, p, r, t, d) => {
	const b = .05 * h * Math.sin(t * 6.4);
	const oy = y - h * .815;
	const v = [
		[x - h * .42, oy + h * .03 + b * .3],
		[x, oy - h * .012],
		[x + h * .42, oy + h * .03 - b * .3]
	];
	const co = (l) => {
		const a = v[l < 0 ? 0 : 2];
		const c = [a[0] + b * .5 * d, a[1] + h * .24 + l * b * .2];
		return [{ p: [a, [c[0], c[1] - h * .05]] }, ...balde(c[0], c[1], h * .075)];
	};
	return [
		...co(-1),
		...figura(x, y, h, { ...p }, {
			...r,
			pegaE: [
				x - h * .2,
				oy + h * .012,
				-1
			],
			pegaD: [
				x + h * .2,
				oy + h * .012,
				1
			]
		}),
		{
			p: v,
			c: true,
			e: h * .045,
			apaga: true
		},
		{
			p: v,
			c: true,
			e: h * .024
		},
		...co(1)
	];
};
const tear = (x, y, k, t) => {
	const w = .85 * k;
	const h = 1.95 * k;
	const o = [{
		f: [
			[x - w, y],
			[x - w, y - h],
			[x + w, y - h],
			[x + w, y]
		],
		k: 0
	}];
	for (let n = 1; n < 13; n++) o.push({
		p: [[x - w + n * w / 6.5, y - h * .95], [x - w + n * w / 6.5, y - h * .2]],
		fino: true,
		t: 5
	});
	const m = y - h * .56;
	const f = [
		[x - w * .88, y - h * .18],
		[x + w * .88, y - h * .18],
		[x + w * .88, m],
		[x - w * .88, m]
	];
	o.push({
		f,
		k: 0
	}, {
		f,
		k: .62,
		t: 0
	});
	for (let r = 0; r < 3; r++) o.push({
		p: Array.from({ length: 15 }, (_, n) => [x - w * .84 + n * w * 1.68 / 14, y - h * (.24 + r * .115) - (n % 2 ? h * .045 : 0)]),
		apaga: true
	});
	const u = Math.sin(t * 3.4);
	o.push({
		p: [[x + u * w * .8 - w * .12, m - h * .03], [x + u * w * .8 + w * .12, m - h * .03]],
		e: .05 * k
	});
	for (const l of [-1, 1]) o.push({
		p: [[x + l * w, y], [x + l * w, y - h * 1.04]],
		e: .11 * k
	});
	for (const q of [.97, .16]) o.push({
		p: [[x - w * 1.1, y - h * q], [x + w * 1.1, y - h * q]],
		e: .1 * k
	});
	o.push(...noQuadril(x + w * .2, y - .5 * k, 1.62 * k, {
		le: [-24, -4],
		ld: [20, 2],
		be: [-60, -150],
		bd: [60, 150],
		cab: 3 * Math.sin(t * 1.7)
	}, {
		saia: .2,
		listras: 2,
		cabelo: "solto",
		rosto: 2,
		pegaE: [
			x + u * w * .5 - w * .3,
			m,
			-1
		],
		pegaD: [
			x + u * w * .5 + w * .5,
			m,
			1
		]
	}));
	return o;
};
const forno = (x, y, k, t) => {
	const r = .95 * k;
	const c = [
		[x - r, y],
		[x - r * .98, y - r * .6],
		[x - r * .66, y - r * 1.12],
		[x, y - r * 1.32],
		[x + r * .66, y - r * 1.12],
		[x + r * .98, y - r * .6],
		[x + r, y]
	];
	const b = [
		[x - r * .36, y - r * .18],
		[x - r * .34, y - r * .52],
		[x, y - r * .72],
		[x + r * .34, y - r * .52],
		[x + r * .36, y - r * .18]
	];
	const o = [
		{
			f: c,
			k: 0
		},
		{
			f: c,
			k: .4,
			t: 0
		},
		{
			p: [...c, c[0]],
			c: true,
			e: .07 * k
		},
		{
			p: Array.from({ length: 13 }, (_, n) => [x - r * .86 + n * r * 1.72 / 12, y - r * (.86 + (n % 2 ? .12 : 0) + .06 * Math.sin(n / 12 * Math.PI))]),
			fino: true
		},
		{
			f: b,
			k: 0
		},
		{
			f: roda(x, y - r * .26, r * .24, 9, r * (.14 + .03 * Math.sin(t * 9))),
			k: .8,
			t: 6
		},
		{
			p: [...b, b[0]],
			c: true,
			e: .05 * k
		}
	];
	const u = .5 - .5 * Math.cos(t * 1.7);
	const px = x + mix(r * .1, r * 1.25, u);
	const py = y - r * .3;
	const gx = x + r * 2.5 + u * r * .25;
	o.push(...figura(gx, y + .05 * k, 1.68 * k, {
		le: [-20, -4],
		ld: [16, 6],
		be: [-60, -80],
		bd: [-40, -80],
		inc: mix(-14, 2, u)
	}, {
		saia: .12,
		listras: 1,
		cabelo: "pano",
		rosto: -1,
		pegaE: [
			px + r * .95,
			py - r * .22,
			1
		],
		pegaD: [
			px + r * 1.4,
			py - r * .36,
			1
		]
	}));
	o.push({
		p: [[px, py], [px + r * 1.75, py - r * .46]],
		e: .05 * k
	}, {
		f: roda(px - r * .12, py, r * .3, 10, r * .07),
		k: .9
	});
	if (u > .2) o.push({
		f: roda(px - r * .14, py - r * .12, r * .25, 12, r * .13),
		k: 0
	}, {
		f: roda(px - r * .14, py - r * .13, r * .23, 12, r * .12),
		k: .95
	}, ...[0, 1].map((n) => ({
		p: [
			0,
			1,
			2,
			3
		].map((m) => [px - r * .3 + n * r * .3 + Math.sin(m * 1.8 - t * 4 + n) * r * .08, py - r * (.32 + m * .16)]),
		c: true,
		fino: true,
		t: 5
	})));
	return o;
};
const JARRO = [
	[-.21, 0],
	[-.46, -.22],
	[-.5, -.42],
	[-.38, -.68],
	[-.17, -.84],
	[-.27, -1],
	[.27, -1],
	[.17, -.84],
	[.38, -.68],
	[.5, -.42],
	[.46, -.22],
	[.21, 0]
];
const FALTA_JARRO = [
	[.02, -.62],
	[.3, -.66],
	[.43, -.46],
	[.24, -.3],
	[.06, -.38]
];
const noJarro = (x, y, h, ang) => ([a, b]) => {
	const c = Math.cos(ang * G$4);
	const s = Math.sin(ang * G$4);
	const p = a * h;
	const q = (b + .45) * h;
	return [x + p * c - q * s, y - .45 * h + p * s + q * c];
};
const jarro = (x, y, h, ang = 0, o = {}) => {
	const at = noJarro(x, y, h, ang);
	const f = [...JARRO, JARRO[0]].map(at);
	const e = Math.max(.35, h * .04);
	const z = (v, w) => Array.from({ length: 13 }, (_, n) => at([-w + n * w / 6, v + (n % 2 ? .035 : -.035) + .03 * (1 - ((n - 6) / 6) ** 2)]));
	const i = [
		{
			f: JARRO.map((p) => at([p[0] * 1.09, p[1] * 1.05 + .02])),
			k: 0
		},
		{
			f,
			k: .55,
			t: 0
		},
		{
			f: [
				[-.21, 0],
				[-.46, -.22],
				[-.5, -.42],
				[-.38, -.68],
				[-.17, -.84],
				[-.05, -.8],
				[-.16, -.42],
				[-.08, 0]
			].map(at),
			k: .5,
			t: 1,
			v: true
		}
	];
	i.push({
		p: z(-.5, .46),
		apaga: true,
		e: Math.max(.28, h * .03)
	}, {
		p: [
			[-.42, -.62],
			[0, -.58],
			[.42, -.62]
		].map(at),
		c: true,
		apaga: true,
		fino: h < 12,
		e: .02 * h
	}, {
		p: [
			[-.47, -.3],
			[0, -.25],
			[.47, -.3]
		].map(at),
		c: true,
		apaga: true,
		fino: h < 12,
		e: .02 * h
	});
	i.push({
		p: f,
		e
	}, {
		p: [
			[-.25, -.95],
			[0, -.92],
			[.25, -.95]
		].map(at),
		c: true,
		apaga: true,
		fino: h < 12,
		e: .02 * h
	});
	const asa = Array.from({ length: 11 }, (_, k) => {
		const u = k / 10;
		const v = 1 - u;
		const p = [0, 1].map((j) => v * v * v * [-.19, -.88][j] + 3 * v * v * u * [-.5, -1.06][j] + 3 * v * u * u * [-.78, -.74][j] + u * u * u * [-.42, -.6][j]);
		return [...at(p), .042 * h];
	});
	i.unshift({
		f: tubo(asa)(.7),
		k: 0
	}, {
		f: tubo(asa)(0),
		k: .85,
		t: 1
	});
	const bo = Array.from({ length: 15 }, (_, n) => at([Math.cos(n / 14 * TAU$9) * .2, -1 + Math.sin(n / 14 * TAU$9) * .055]));
	i.push({
		f: bo,
		k: 0
	}, {
		p: bo,
		e: e * .6
	});
	if (o.racha) for (const r of [
		[
			[-.17, -.84],
			[-.06, -.7],
			[.02, -.62],
			[.06, -.38],
			[-.08, -.24],
			[-.02, 0]
		],
		[
			[-.48, -.48],
			[-.28, -.42],
			[-.16, -.5],
			[.02, -.62]
		],
		[
			[.06, -.38],
			[.24, -.3],
			[.3, -.12],
			[.28, 0]
		],
		[
			[-.08, -.24],
			[-.3, -.16],
			[-.42, -.19]
		],
		[[.3, -.66], [.24, -.8]],
		[[.43, -.46], [.5, -.45]]
	]) i.push({
		p: r.map(at),
		apaga: true,
		e: .035 * h
	}, ...o.falta ? [] : []);
	if (o.falta) i.push({
		f: FALTA_JARRO.map(at),
		k: 0
	}, {
		p: [...FALTA_JARRO, FALTA_JARRO[0]].map(at),
		fino: true,
		t: 5
	});
	else if (o.racha) i.push({
		p: [...FALTA_JARRO, FALTA_JARRO[0]].map(at),
		apaga: true,
		e: .03 * h
	});
	return i;
};
const cacoBarro = (x, y, r, ang, seed, t) => {
	const q = rnd(seed * 37 + 3);
	const n = 5;
	const f = Array.from({ length: n }, (_, k) => {
		const a = ang + k / n * TAU$9 + (q() - .5) * .7;
		const d = r * (.65 + .5 * q());
		return [x + Math.cos(a) * d, y + Math.sin(a) * d * .72];
	});
	const u = [Math.cos(ang), Math.sin(ang) * .72];
	return [
		{
			f,
			k: 0
		},
		{
			f,
			k: .62,
			t: t ?? 0
		},
		{
			p: [...f, f[0]],
			fino: r < 1.1,
			e: r * .2,
			t
		},
		...r > 1 ? [{
			p: [
				-.55,
				-.2,
				.15,
				.5
			].map((d, k) => [x + u[0] * d * r - u[1] * r * (k % 2 ? .16 : -.1), y + u[1] * d * r + u[0] * r * (k % 2 ? .16 : -.1)]),
			apaga: true,
			fino: r < 2.4,
			e: r * .1
		}] : []
	];
};
const MEIO$1 = [DADO.x, DADO.z];
const volta3 = (r, y, n = 44) => Array.from({ length: n + 1 }, (_, k) => [
	MEIO$1[0] + Math.sin(k / n * TAU$9) * r,
	y,
	MEIO$1[1] - Math.cos(k / n * TAU$9) * r
]);
const PE$1 = 46;
const FUNDO$1 = 30.5;
const ALTO = 7.5;
const mirim = (R, p, t, f, h = 1.8) => {
	const q = R.L.ponto(p);
	if (!q || q.z < 5) return [];
	const a = h * q.k;
	const b = Math.sin(t * 7 + f);
	if (a < 3) return [
		{
			p: [[q.x, q.y], [q.x + a * .06, q.y - a * .72]],
			t: 2
		},
		{
			dot: [
				q.x + a * .08,
				q.y - a * .88,
				Math.max(.2, a * .12)
			],
			t: 2
		},
		{
			p: [[q.x + a * .05, q.y - a * .6], [q.x + a * .42, q.y - a * (.62 + .3 * b)]],
			fino: true,
			t: 2
		}
	];
	return figura(q.x, q.y, a, {
		le: [-14, -4],
		ld: [16, 4],
		be: [50, 80 + 50 * b],
		bd: [60, 90 + 50 * b],
		inc: 8 + 8 * b
	}, {
		saia: .1,
		cabelo: "curto",
		rosto: 1
	});
};
const cova = (R) => {
	const pe = volta3(PE$1, 0);
	const be = volta3(38, ALTO);
	const de2 = volta3(35, 7.3);
	const fu = volta3(FUNDO$1, 1.2);
	const n = pe.length - 1;
	const fundo = [];
	fundo.push(...R.f(be, 0), ...R.f(be, .4, 0), ...R.f(de2, 0), ...R.f(de2, .1, 5));
	if (R.c.p[1] > 7.5) {
		for (let k = 0; k < n; k += 2) fundo.push(...R.r([de2[k], fu[k]], {
			fino: true,
			t: 5
		}));
		fundo.push(...R.r(fu, {
			fino: true,
			t: 1,
			c: true
		}));
	}
	fundo.push(...R.r(de2, {
		fino: true,
		c: true
	}), ...R.r(be, {
		e: .5,
		c: true
	}));
	const frente = [];
	const faixa = (a, b, k0, k1, k, t) => {
		const f = [...a.slice(k0, k1 + 1), ...b.slice(k0, k1 + 1).reverse()];
		frente.push(...R.f(f, 0), ...R.f(f, k, t));
	};
	const roda1 = (v) => [...v.slice(33, 44), ...v.slice(0, 12)];
	const P = roda1(pe);
	const B = roda1(be);
	faixa(P, B, 0, 10, .4, 0);
	faixa(P, B, 10, 22, .14, 5);
	for (let k = 0; k < P.length; k++) frente.push(...R.r([P[k], B[k]], {
		fino: true,
		t: k < 11 ? 1 : 5
	}));
	for (const u of [.35, .7]) frente.push(...R.r(P.map((p, k) => [
		mix(p[0], B[k][0], u),
		mix(p[1], B[k][1], u),
		mix(p[2], B[k][2], u)
	]), {
		fino: true,
		t: 5,
		c: true
	}));
	const z = [];
	for (let k = 0; k < B.length - 1; k++) for (const u of [
		0,
		.25,
		.5,
		.75
	]) {
		const y = Math.round(k * 4 + u * 4) % 2 ? 7 : 5.4;
		const f = mix(1, PE$1 / 38, (ALTO - y) / ALTO);
		const x = mix(B[k][0], B[k + 1][0], u);
		const w = mix(B[k][2], B[k + 1][2], u);
		z.push([
			MEIO$1[0] + (x - MEIO$1[0]) * f,
			y,
			MEIO$1[1] + (w - MEIO$1[1]) * f
		]);
	}
	frente.push(...R.r(z, {
		fino: true,
		t: 2
	}), ...R.r(B, {
		e: .55,
		c: true
	}), ...R.r(P, {
		e: .5,
		c: true,
		t: 1
	}));
	return {
		fundo,
		frente
	};
};
const casaNova = (R, o = {}) => {
	const s = DADO.s;
	const alt = cl(o.alt ?? 1);
	if (alt < .02) return [];
	const pc = pontoCasa;
	const obra = alt < .995;
	const out = [];
	const tr = o.tras ?? 0;
	const t = o.t ?? 0;
	const FI = 12;
	const topo = (u, n) => obra ? Math.max(.02, Math.min(1, Math.floor(alt * FI + 1.7 * hash(Math.floor(u * 9.99) + n * 13, 7) - .6) / FI)) : 1;
	const beira = (n) => {
		if (!obra) return [[0, 1], [1, 1]];
		const p = [];
		for (let k = 0; k < 10; k++) {
			const v = topo((k + .5) / 10, n);
			p.push([k / 10, v], [(k + 1) / 10, v]);
		}
		return p;
	};
	const face = (at, pips, n, sol2) => {
		const f = [
			at(0, 0),
			...beira(n).map(([u, v]) => at(u, v)),
			at(1, 0)
		];
		out.push(...R.f(f, 0), ...R.f(f, mix(sol2 ? .46 : .1, .03, tr), sol2 ? 0 : 5));
		const med = o.perto ? FI : 6;
		for (let k = 1; k < med; k++) if (k / med < alt + .05) for (let m = 0; m < 10; m++) {
			const v = k / med;
			if (v <= topo((m + .5) / 10, n)) out.push(...R.r([at(m / 10, v), at((m + 1) / 10, v)], {
				fino: true,
				t: 4,
				...sol2 && !tr ? { apaga: true } : {}
			}));
		}
		if (o.perto) for (let k = 0; k < FI; k++) for (let m = 0; m < 7; m++) {
			const u = (m + k % 2 * .5 + .12) / 7.2;
			if (u < .98 && (k + 1) / FI <= topo(u, n) + .01) out.push(...R.r([at(u, k / FI), at(u, (k + 1) / FI)], {
				fino: true,
				t: 4,
				...sol2 && !tr ? { apaga: true } : {}
			}));
		}
		if (!sol2) for (let u0 = -.4; u0 < 1; u0 += o.perto ? .045 : .09) {
			const va = Math.max(0, -u0 / .4);
			const vb = Math.min(alt, (1 - u0) / .4);
			if (vb > va) out.push(...R.r([at(u0 + .4 * va, va), at(u0 + .4 * vb, vb)], {
				fino: true,
				t: 5
			}));
		}
		for (const [u, v] of pips) {
			if (v - .08 > alt) continue;
			const c = Array.from({ length: 21 }, (_, m) => at(u + Math.cos(m / 20 * TAU$9) * .085, Math.min(v + Math.sin(m / 20 * TAU$9) * .085, topo(u, n))));
			out.push(...R.f(c, 0), ...R.r(c, { e: o.perto ? .6 : .42 }));
		}
		out.push(...R.r([...f, f[0]], {
			e: o.perto ? .8 : .62,
			t: tr > .5 ? 1 : void 0
		}));
	};
	if (obra) {
		const y = alt * s;
		if (R.c.p[1] > DADO.y + y) out.push(...R.f([
			pc(0, 0, y),
			pc(s, 0, y),
			pc(s, s, y),
			pc(0, s, y)
		], 0), ...R.r([
			pc(s, 0, y),
			pc(s, s, y),
			pc(0, s, y)
		], {
			e: .5,
			t: 1
		}), ...R.r([
			pc(s - 3, 3, y),
			pc(s - 3, s - 3, y),
			pc(3, s - 3, y)
		], {
			fino: true,
			t: 5
		}));
	} else if (R.c.p[1] > DADO.y + s) {
		const f = [
			pc(0, 0, s),
			pc(s, 0, s),
			pc(s, s, s),
			pc(0, s, s)
		];
		out.push(...R.f(f, 0), ...R.f(f, mix(.72, .1, tr), 1), ...R.r([...f, f[0]], { e: o.perto ? .8 : .62 }));
		const c = Array.from({ length: 25 }, (_, m) => pc((.5 + Math.cos(m / 24 * TAU$9) * .14) * s, (.5 + Math.sin(m / 24 * TAU$9) * .14) * s, s));
		out.push(...R.f(c, 0), ...R.r(c, { e: .45 }));
	}
	face((u, v) => pc(0, (1 - u) * s, v * s), [[.27, .73], [.73, .27]], 0, true);
	face((u, v) => pc(u * s, 0, v * s), [
		[.24, .76],
		[.5, .5],
		[.76, .24]
	], 1, false);
	if (obra) {
		const h = alt * s;
		for (const [u, v] of [
			[-2.5, 30],
			[-2.5, 12],
			[10, -2.5],
			[28, -2.5]
		]) {
			const lado = u < 0;
			const q = (d, y) => lado ? pc(u, v + d, y) : pc(u + d, v, y);
			out.push(...R.r([q(0, 0), q(0, h + 3)], { t: 1 }), ...R.r([q(5, 0), q(5, h + 3)], { t: 1 }));
			for (let y = 4; y < h + 2; y += 5) out.push(...R.r([q(-.5, y), q(5.5, y)], {
				fino: true,
				t: 2
			}), ...R.r([q(0, y), q(5, Math.min(h + 3, y + 5))], {
				fino: true,
				t: 5
			}));
		}
		const g0 = pc(20, 20, h);
		const a = .5 * Math.sin(t * .9);
		const top = [
			g0[0],
			h + 15,
			g0[2]
		];
		const bra = [
			g0[0] - 15 * Math.cos(a),
			h + 17 - 1.5 * Math.sin(t * 1.4),
			g0[2] - 15 * Math.sin(a)
		];
		const pes = [
			bra[0],
			h + 6 + 3 * Math.sin(t * 1.4),
			bra[2]
		];
		out.push(...R.r([g0, top], { e: .6 }), ...R.r([
			[
				g0[0] + 7,
				h + 12,
				g0[2]
			],
			top,
			bra
		], { e: .45 }), ...R.r([bra, pes], { fino: true }));
		const pb = R.L.ponto(pes);
		if (pb) {
			const w = 2 * pb.k;
			const f = [
				[pb.x - w, pb.y],
				[pb.x + w, pb.y],
				[pb.x + w, pb.y + w * 1.2],
				[pb.x - w, pb.y + w * 1.2]
			];
			out.push({
				f,
				k: 0
			}, {
				f,
				k: .8,
				t: 1
			}, { p: [...f, f[0]] });
		}
		for (let k = 0; k < 7; k++) {
			const u = .08 + k * .14;
			const n = k % 2;
			out.push(...mirim(R, n ? pc(u * s, 0, topo(u, 1) * s) : pc(0, (1 - u) * s, topo(u, 0) * s), t, k * 1.7, 2.6));
		}
	}
	return out;
};
const obraNoFim = (o = {}) => (R) => {
	const c = cova(R);
	const m = [];
	if ((o.alt ?? 1) < .02) for (let k = 0; k < 9; k++) {
		const a = -1.35 + k * .34;
		m.push(...mirim(R, [
			MEIO$1[0] + Math.sin(a) * 36.5,
			ALTO,
			MEIO$1[1] - Math.cos(a) * 36.5
		], o.t ?? 0, k * 2.1, 3.2));
	}
	return [
		...c.fundo,
		...casaNova(R, o),
		...c.frente,
		...m
	];
};
const volta = (p) => {
	const q = [...p].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
	const meia = (l) => {
		const h = [];
		for (const c of l) {
			while (h.length > 1 && (h[h.length - 1][0] - h[h.length - 2][0]) * (c[1] - h[h.length - 2][1]) - (h[h.length - 1][1] - h[h.length - 2][1]) * (c[0] - h[h.length - 2][0]) <= 0) h.pop();
			h.push(c);
		}
		return h.slice(0, -1);
	};
	return [...meia(q), ...meia(q.reverse())];
};
const silhuetaCasa = (R) => {
	const s = DADO.s;
	return volta([0, s].flatMap((y) => [
		[0, 0],
		[s, 0],
		[s, s],
		[0, s]
	].map(([a, b]) => {
		const p = R.L.ponto(pontoCasa(a, b, y));
		return p ? [p.x, p.y] : [60, 25];
	})));
};
const quinaCasa = (R) => {
	const s = DADO.s;
	const at = (a, b, y) => {
		const p = R.L.ponto(pontoCasa(a, b, y));
		return p ? [p.x, p.y] : [60, 25];
	};
	return [
		[
			0,
			0,
			0
		],
		[
			s,
			0,
			s
		],
		[
			0,
			s,
			s
		]
	].map(([a, b, y]) => [at(0, 0, s), at(a, b, y)]);
};
const pontilhado = (p, u = 1, passo = 2.1, e = .5, t) => {
	const o = [];
	const L = p.reduce((a, q, k) => a + (k ? Math.hypot(q[0] - p[k - 1][0], q[1] - p[k - 1][1]) : 0), 0);
	const n = Math.round(L / passo);
	const em = (d) => {
		for (let k = 1; k < p.length; k++) {
			const l = Math.hypot(p[k][0] - p[k - 1][0], p[k][1] - p[k - 1][1]);
			if (d <= l) return [mix(p[k - 1][0], p[k][0], d / l), mix(p[k - 1][1], p[k][1], d / l)];
			d -= l;
		}
		return p[p.length - 1];
	};
	for (let k = 0; k < n * u; k++) o.push({
		p: [em(k * L / n), em((k + .5) * L / n)],
		e,
		t
	});
	return o;
};
const morroCortado = (t) => (R) => {
	const o = [];
	const at = (dx, y) => doMorro(R, dx, y);
	for (const [a, b, y] of [
		[
			-54,
			52,
			0
		],
		[
			-46,
			45,
			6.5
		],
		[
			-37,
			36,
			13
		],
		[
			-29,
			30,
			19.5
		],
		[
			-14,
			24,
			26
		],
		[
			-6,
			14,
			32
		]
	]) {
		const f = [
			at(a, y),
			at(a + .6, y + 6.5),
			at(b - .6, y + 6.5),
			at(b, y)
		];
		o.push(...R.f(f, 0), ...R.f(f, .22, 5), ...R.f([
			at(a, y),
			at(a + .6, y + 6.5),
			at(a + (b - a) * .4, y + 6.5),
			at(a + (b - a) * .34, y)
		], .34, 0));
		const q = rnd(Math.round(y * 9) + 4);
		for (let x = a + 2; x < b - 1; x += 3.4 + q() * 2.6) o.push(...R.r([at(x, y + .4), at(x + .2, y + 6.1)], {
			fino: true,
			t: x < a + (b - a) * .4 ? 1 : 5
		}));
		o.push(...R.r([...f, f[0]], { e: .45 }));
	}
	const r2 = [
		at(24, 26),
		at(30, 25),
		at(38, 16),
		at(47, 6),
		at(58, 0),
		at(45, 0),
		at(45, 6.5),
		at(36, 6.5),
		at(36, 13),
		at(30, 13),
		at(30, 19.5),
		at(24, 19.5)
	];
	o.push(...R.f(r2, 0), ...R.f(r2, .2, 5), ...R.r(r2.slice(0, 5), {
		c: true,
		e: .45
	}));
	for (const [x, y, f] of [
		[
			-40,
			13,
			0
		],
		[
			-31,
			19.5,
			2
		],
		[
			-22,
			26,
			1
		],
		[
			-9,
			32,
			3
		],
		[
			4,
			38.5,
			5
		],
		[
			18,
			32,
			2.4
		],
		[
			27,
			26,
			4
		],
		[
			-48,
			6.5,
			1.3
		],
		[
			12,
			38.5,
			.6
		]
	]) o.push(...mirim(R, at(x, y), t, f, 3.2));
	return o;
};
const arvore = (x, y, h, copa, t, seed = 3) => {
	const q = rnd(seed * 71 + 5);
	const o = [];
	const v = .02 * h * Math.sin(t * 1.3);
	const w = Math.max(.28, .035 * h + copa * .05);
	const topo = [x + .06 * h + v, y - h + copa * .75];
	const tr = [
		[x - w * 1.7, y + .4],
		[x - w * .9, y - h * .12],
		[x - w * .55 + .02 * h, y - h * .4],
		[topo[0] - w * .35, topo[1]],
		[topo[0] + w * .35, topo[1]],
		[x + w * .6 + .02 * h, y - h * .4],
		[x + w * .95, y - h * .12],
		[x + w * 1.8, y + .4]
	];
	o.push({
		f: tr,
		k: 0
	}, {
		f: tr,
		k: .45,
		t: 0
	}, {
		p: tr,
		c: true,
		e: .5
	});
	if (w > 1) for (const m of [
		-.4,
		.05,
		.45
	]) o.push({
		p: [
			[x + m * w * 1.4, y - .5],
			[x + m * w * .9, y - h * .18],
			[x + m * w * .7 + .02 * h, y - h * .38]
		],
		c: true,
		apaga: true,
		fino: true
	});
	const folha = (a, b, g, l) => {
		const c = Math.cos(g);
		const s = Math.sin(g);
		const f = [
			[0, 0],
			[.45, -.26],
			[1, 0],
			[.45, .26]
		].map(([m, n]) => [a + (m * c - n * s) * l, b + (m * s + n * c) * l]);
		o.push({
			f,
			k: 0
		}, {
			f,
			k: .85,
			t: 1
		}, {
			p: [...f, f[0]],
			fino: true
		});
	};
	if (copa < 3) {
		for (let k = 0; k < 6; k++) {
			const u = .4 + k * .115;
			const l = h * (.2 - k * .012);
			folha(mix(x, topo[0], u), mix(y, y - h, u), (k % 2 ? 0 : Math.PI) + (k % 2 ? -.45 : .45) + .12 * Math.sin(t * 2 + k), l);
		}
		folha(topo[0], y - h * .98, -Math.PI / 2 + .1 * Math.sin(t * 2), h * .17);
		return o;
	}
	const c0 = [topo[0], y - h + copa];
	const bolas = [[
		0,
		0,
		.72
	]];
	for (let k = 0; k < 8; k++) {
		const a = k / 8 * TAU$9 + .3;
		bolas.push([
			Math.cos(a) * .62,
			Math.sin(a) * .46,
			.4 + .12 * q()
		]);
	}
	const fs = bolas.map(([a, b, r]) => (d) => Array.from({ length: 23 }, (_, k) => {
		const g = k / 22 * TAU$9;
		const rr = r * copa * (1 + .07 * Math.sin(g * 9 + a * 20)) + d;
		return [c0[0] + a * copa + v * (1 - b) + Math.cos(g) * rr, c0[1] + b * copa + Math.sin(g) * rr * .86];
	}));
	for (const f of fs) o.push({
		f: f(.9),
		k: 0
	});
	for (const f of fs) o.push({
		f: f(.35),
		k: .97
	});
	for (const f of fs) o.push({
		f: f(-.35),
		k: .3,
		t: 5
	});
	for (const [a, b, r] of bolas) o.push({
		f: roda(c0[0] + (a - .12) * copa, c0[1] + (b - .14) * copa, r * copa * .62, 12, r * copa * .5),
		k: .45,
		t: 1,
		v: true
	});
	for (let k = 0; k < 16 + copa * 3; k++) {
		const g = q() * TAU$9;
		const d = Math.sqrt(q()) * .92;
		const px = c0[0] + Math.cos(g) * d * copa + v + .12 * Math.sin(t * 2.6 + k);
		const py = c0[1] + Math.sin(g) * d * copa * .8;
		const l = .7 + .03 * copa;
		o.push({
			p: [
				[px - l, py],
				[px - l * .3, py - l * .7],
				[px + l * .5, py - l * .6],
				[px + l, py + l * .1]
			],
			c: true,
			fino: true,
			t: k % 3 ? 1 : 2
		});
	}
	return o;
};
const mira = (p, a, f) => ({
	p,
	yaw: Math.atan2(a[0] - p[0], a[2] - p[2]) / G$4,
	pitch: Math.atan2(a[1] - p[1], Math.hypot(a[0] - p[0], a[2] - p[2])) / G$4,
	f
});
const gargalo = (cx, cy, s, ang = 0, boca = .26) => {
	const c = Math.cos(ang * G$4);
	const n = Math.sin(ang * G$4);
	const at = ([a, b]) => [cx + s * (a * c - b * n), cy + s * (a * n + b * c)];
	const perfil = [
		[.3, -1],
		[.31, -.93],
		[.235, -.89],
		[.215, -.76],
		[.25, -.64],
		[.48, -.5],
		[.74, -.31],
		[.9, -.1]
	];
	const dentes = [
		[.97, 0],
		[.86, -.05],
		[.72, .04],
		[.55, -.16],
		[.47, -.06],
		[.27, -.11],
		[.14, .06],
		[.02, -.04],
		[-.1, -.19],
		[-.3, .02],
		[-.37, -.1],
		[-.55, .04],
		[-.72, -.12],
		[-.93, 0]
	];
	const f = [
		...perfil,
		...dentes,
		...[...perfil].reverse().map(([a, b]) => [-a, b])
	].map(at);
	if (s < 6) return [{
		f: f.map(([a, b]) => [cx + (a - cx) * 1.25, cy + .3 + (b - cy) * 1.2]),
		k: 0
	}, {
		f,
		k: 1,
		t: 3
	}];
	const miudo = s < 14;
	const E = (k) => ({
		e: k * s,
		fino: k * s < .24
	});
	const elipse = (r, y, a0 = 0, a1 = TAU$9, m = 24) => Array.from({ length: m + 1 }, (_, k) => {
		const g = a0 + (a1 - a0) * k / m;
		return at([Math.cos(g) * r, y + Math.sin(g) * r * boca]);
	});
	const o = [];
	const asa = Array.from({ length: 15 }, (_, k) => {
		const u = k / 14;
		const v = 1 - u;
		const p = [0, 1].map((j) => v * v * v * [-.2, -.84][j] + 3 * v * v * u * [-.56, -1.08][j] + 3 * v * u * u * [-.86, -.72][j] + u * u * u * [-.5, -.42][j]);
		return [...at(p), s * (.057 + .02 * (2 * u - 1) ** 4)];
	});
	o.push({
		f: tubo(asa)(1.1),
		k: 0
	}, {
		f: tubo(asa)(.02 * s),
		k: 1
	}, {
		f: tubo(asa)(-.012 * s),
		k: 0
	}, {
		f: tubo(asa)(-.012 * s),
		k: .6,
		t: 0
	});
	o.push({
		f: f.map(([a, b], k) => [a + (k < 8 ? .8 : k > 21 ? -.8 : 0), b]),
		k: 0
	}, {
		f,
		k: .36,
		t: 0
	});
	o.push({
		f: [
			[-.24, -.88],
			[-.05, -.86],
			[-.08, -.62],
			[-.3, -.4],
			[-.45, -.1],
			[-.9, -.06],
			[-.74, -.31],
			[-.48, -.5],
			[-.25, -.64]
		].map(at),
		k: .4,
		t: 1,
		v: true
	});
	if (!miudo) for (const m of [
		.5,
		.68,
		.84
	]) o.push({
		p: [
			[.235 * m, -.86],
			[.225 * m, -.7],
			[.52 * m, -.46],
			[.86 * m, -.18]
		].map(at),
		c: true,
		fino: true,
		t: 5
	});
	const volta1 = (y, w, k) => at([k * w, y + .13 * Math.sqrt(Math.max(0, 1 - k * k))]);
	const m = 22;
	const zig = Array.from({ length: 23 }, (_, k) => {
		const u = -.96 + 1.92 * k / m;
		const p = volta1(-.42, .62, u);
		return [p[0] + (k % 2 ? 1 : -1) * .04 * s * -n, p[1] + (k % 2 ? .04 : -.04) * s];
	});
	o.push({
		p: zig,
		apaga: true,
		e: .05 * s
	}, {
		p: zig,
		...E(.026)
	});
	for (const [y, w] of [[-.51, .5], [-.33, .73]]) o.push({
		p: Array.from({ length: 13 }, (_, k) => volta1(y, w, -.97 + 1.94 * k / 12)),
		c: true,
		...E(.014)
	});
	for (const q of [
		[
			[.27, -.11],
			[.3, -.2],
			[.24, -.28]
		],
		[
			[-.1, -.19],
			[-.14, -.28],
			[-.08, -.36]
		],
		[[.55, -.16], [.52, -.26]]
	]) o.push({
		p: q.map(at),
		apaga: true,
		e: .022 * s
	});
	o.push({
		p: [...f, f[0]],
		...E(.026)
	});
	const l0 = elipse(.3, -1);
	const faixaL = [...elipse(.3, -1, 0, Math.PI, 12), ...elipse(.31, -.92, Math.PI, 0, 12)];
	o.push({
		f: faixaL,
		k: 0
	}, {
		f: faixaL,
		k: .7,
		t: 1
	}, {
		p: elipse(.31, -.92, 0, Math.PI, 12),
		c: true,
		...E(.02)
	});
	o.push({
		f: l0,
		k: 0
	}, {
		f: l0,
		k: .95,
		t: 2
	}, {
		p: l0,
		...E(.02)
	}, {
		f: elipse(.225, -.995),
		k: 0
	});
	if (!miudo) o.push({
		p: elipse(.2, -.94, Math.PI * 1.12, Math.PI * 1.88, 10),
		c: true,
		fino: true,
		t: 5
	}, {
		p: elipse(.225, -.995),
		fino: true,
		t: 1
	});
	return o;
};
const graos = (x, y, w, h, sd = 1) => {
	const q = rnd(sd * 37 + 3);
	const f = Array.from({ length: 13 }, (_, k) => {
		const u = -1 + k / 6;
		return [x + u * w, y - h * (1 - Math.abs(u) ** 1.4) + (k % 2 ? .25 : 0)];
	});
	const o = [{
		f: f.map(([a, b]) => [a, b - .4]),
		k: 0
	}, {
		f,
		k: .75,
		t: 1
	}];
	for (let k = 0; k < 8 + w * 1.6; k++) {
		const u = q() * 2 - 1;
		o.push({
			dot: [
				x + u * w * 1.25,
				y - q() * h * .9 * (1 - Math.abs(u)) + .3 * q(),
				.2 + .12 * q()
			],
			t: 3
		});
	}
	return o;
};
// src/ui/conto/baldes3.ts
const TN = 256;
let FOLHA = null;
const folhaPo = () => {
	if (FOLHA) return FOLHA;
	const f = new Float32Array(TN * TN);
	for (const [p, w] of [
		[5, .46],
		[11, .27],
		[23, .17],
		[49, .1]
	]) for (let y = 0; y < TN; y++) {
		const v = y / TN * p;
		const b = Math.floor(v);
		const fv = suave(v - b);
		for (let x = 0; x < TN; x++) {
			const u = x / TN * p;
			const a = Math.floor(u);
			const fu = suave(u - a);
			const h = (m, n) => hash(m % p * 19 + p, n % p * 31 + p * 7);
			f[y * TN + x] += w * ((h(a, b) * (1 - fu) + h(a + 1, b) * fu) * (1 - fv) + (h(a, b + 1) * (1 - fu) + h(a + 1, b + 1) * fu) * fv);
		}
	}
	return FOLHA = f;
};
const ruido = (x, y) => {
	const f = folhaPo();
	const u = (x - Math.floor(x)) * TN;
	const v = (y - Math.floor(y)) * TN;
	const a = Math.floor(u) % TN;
	const b = Math.floor(v) % TN;
	const a1 = (a + 1) % TN;
	const b1 = (b + 1) % TN;
	const fu = u - Math.floor(u);
	const fv = v - Math.floor(v);
	return (f[b * TN + a] * (1 - fu) + f[b * TN + a1] * fu) * (1 - fv) + (f[b1 * TN + a] * (1 - fu) + f[b1 * TN + a1] * fu) * fv;
};
const po = (t, cs, tom = 5) => ({
	t: tom,
	nev: (x, y) => {
		let c = 0;
		let g = 0;
		for (const q of cs) {
			const d = q.d(x, y);
			if (d <= .02) continue;
			const s = (q.s ?? 1) * .37;
			const a = q.a ?? 1.5;
			const u = (x - q.v[0] * t) / q.l + s;
			const v = (y - q.v[1] * t) * a / q.l + s * 1.7;
			const e = .05 * (ruido(u * .9 + .3, v * .9 + .7) - .5);
			const n = ruido(u + e, v + e);
			if (q.lisa) {
				const k = cl(d * (.72 + .9 * (n - .2)));
				g = mix(g, cl((q.g ?? .42) + .5 * (n - .5), .08, .8), k);
				c = 1 - (1 - c) * (1 - k);
				continue;
			}
			const k = suave((n - .72 + .62 * d) / .2);
			if (k <= 0) continue;
			const lu = n - ruido(u + e + 2.6 / q.l, v + e + 4.2 * a / q.l);
			const cg = cl((q.g ?? .42) + 1.9 * lu, .1, .8);
			g = mix(g, cg, k);
			c = 1 - (1 - c) * (1 - k);
		}
		return [c, g];
	}
});
const noTom = (i, t) => i.map((q) => "p" in q && q.apaga || q.t !== void 0 && (q.t >= 4 || q.t < 0) ? q : {
	...q,
	t
});
const comBalde = (x, y, h, fase, d, r, o = {}) => {
	const p = o.pose ?? andando(fase, 1, o.corre ?? 0);
	const m = [x + .075 * h + .012 * h * Math.sin(fase), y - (.425 + .008 * Math.cos(fase * 2)) * h];
	const s = .235 * h;
	const ang = 3 * Math.sin(fase * 2 + .6) * (1 + (o.corre ?? 0));
	const b = [m[0] - Math.sin(ang * Math.PI / 180) * 1.12 * s, m[1] + 1.12 * s];
	const f = [
		...figura(x, y, h, {
			...p,
			cab: (p.cab ?? 0) + (o.cab ?? 0)
		}, {
			...r,
			rosto: 1,
			vento: o.vento ?? -.1,
			pegaE: [
				m[0],
				m[1],
				-1
			]
		}),
		...baldeM(b[0], b[1], s, ang, {
			agua: o.agua ?? 1,
			alca: 1,
			remendo: o.rem,
			t: o.t
		}),
		...dedos(m, 0, h)
	];
	return d < 0 ? espelha(f, x) : f;
};
const T1$1 = {
	clarao: 1.3,
	apaga: 2.3,
	baque: 2.6,
	senta: 3.05,
	olha: 3.95
};
const oClarao = (t) => {
	const cla = de(t, T1$1.clarao, T1$1.clarao + .1) * (1 - de(t, T1$1.apaga - .16, T1$1.apaga));
	const an = cl((t - T1$1.clarao) / (T1$1.apaga - T1$1.clarao));
	const tr = t < T1$1.baque ? 0 : Math.exp(-(t - T1$1.baque) * 2.6);
	const sx = .5 * tr * Math.sin(t * 61);
	const sy = .35 * tr * Math.sin(t * 53 + 1);
	const pa = [];
	const CX = 25;
	const CY = 38;
	const TY = -5;
	const fu = [
		[CX, TY],
		[130, TY],
		[130, CY],
		[CX, CY]
	];
	const es = [
		[CX, TY],
		[CX, CY],
		[-10, 57],
		[-10, -22]
	];
	const ch = [
		[CX, CY],
		[130, CY],
		[130, 64],
		[-10, 64],
		[-10, 57]
	];
	const luz = .07 + .2 * cla;
	pa.push({
		f: es,
		k: 0
	}, {
		f: es,
		k: .05 + .05 * cla,
		t: 4
	}, {
		f: fu,
		k: 0
	}, {
		f: fu,
		k: luz,
		t: 4
	}, {
		f: ch,
		k: 0
	}, {
		f: ch,
		k: .1 + .12 * cla,
		t: 4
	});
	const q = rnd(101);
	for (let k = 0; k < 46; k++) {
		const x = 27 + q() * 92;
		const y = -2 + q() * 38;
		pa.push({
			p: [
				[x, y],
				[x + 2 + 2.4 * q(), y],
				[x + 4, y + 1.7]
			],
			fino: true,
			t: 4
		});
	}
	for (let k = 0; k < 14; k++) {
		const u = q();
		const v = q();
		const x = mix(CX, -10, u);
		const y = mix(mix(TY, -22, u), mix(CY, 57, u), v);
		pa.push({
			p: [[x, y], [x - 3, y + mix(-1.4, 1.7, v)]],
			fino: true,
			t: 4
		});
	}
	for (let k = 0; k < 9; k++) {
		const x = 29 + k * 13;
		pa.push({
			p: [[x, CY], [60 + (x - 60) * 1.9, 64]],
			fino: true,
			t: 4
		});
	}
	for (const y of [42.5, 49]) pa.push({
		p: [[mix(CX, -10, (y - CY) / 19), y], [130, y]],
		fino: true,
		t: 4
	});
	for (const x of [
		36,
		58,
		80,
		102
	]) {
		const f = [
			[x, TY],
			[x + 5, TY],
			[60 + (x + 5 - 60) * 1.5, -14],
			[60 + (x - 60) * 1.5, -14]
		];
		pa.push({
			f,
			k: 0
		}, {
			f,
			k: .3,
			t: 5
		}, {
			f: roda(x + 2.5, -3.6, 2, 12, 1.7),
			k: 0
		}, {
			f: roda(x + 2.5, -3.6, 2, 12, 1.7),
			k: .36,
			t: 5
		}, {
			p: roda(x + 2.5, -3.6, 2, 12, 1.7),
			fino: true,
			t: 1
		});
	}
	const bal = .5 * Math.sin(t * 1.3) + 2.6 * tr * Math.sin(t * 9);
	for (const [x, n] of [[66, 5], [70.5, 4]]) {
		const p = [
			[x, -3],
			[x + bal * .4, 1],
			[x + bal, 6]
		];
		pa.push({
			p,
			c: true,
			fino: true,
			t: 1
		});
		for (let k = 0; k < n; k++) for (const l of [-1, 1]) pa.push({
			p: [[x + bal * (.4 + .12 * k), .40000000000000036 + k * 1.3], [x + bal * (.5 + .12 * k) + l * 1.5, 2.2 + k * 1.35]],
			e: .45,
			t: 5
		});
	}
	pa.push({
		p: [
			[CX, TY],
			[CX, CY],
			[-10, 57]
		],
		e: .45,
		t: 5
	}, {
		p: [[CX, CY], [130, CY]],
		e: .45,
		t: 5
	}, {
		p: [
			[-10, -22],
			[CX, TY],
			[130, TY]
		],
		e: .45,
		t: 5
	});
	if (cla > .02) {
		const u0 = mix(-.15, .62, an);
		const pt = (u, v) => [mix(CX, -10, u), mix(mix(TY, -22, u), mix(CY, 57, u), v)];
		const a = Math.max(0, u0);
		const b = Math.min(1, u0 + .42);
		if (b > a) {
			const f = [
				pt(a, .34),
				pt(b, .3),
				pt(b, .72),
				pt(a, .7)
			];
			pa.push({
				f,
				k: .74 * cla,
				t: 2,
				v: true
			});
			const m = (a + b) / 2;
			pa.push({
				p: [pt(m, .31), pt(m, .71)],
				apaga: true,
				e: 1
			}, {
				p: [pt(a, .52), pt(b, .51)],
				apaga: true,
				e: 1
			});
		}
		const c0 = mix(76, 12, an);
		const f = [
			[c0 + 6, 38.6],
			[c0 + 27, 38.6],
			[c0 + 26 - 14 * an, 60],
			[c0 - 6 - 16 * an, 60]
		].map(([x, y]) => [Math.max(x, mix(CX, -10, (y - CY) / 19)), y]);
		pa.push({
			f,
			k: .6 * cla,
			t: 1,
			v: true
		});
	}
	const jx = 78;
	const jy = 3;
	const ja = [];
	const mo = [
		[75.4, .6000000000000001],
		[104.6, .6000000000000001],
		[104.6, 24.6],
		[75.4, 24.6]
	];
	const va = [
		[jx, jy],
		[102, jy],
		[102, 22],
		[jx, 22]
	];
	ja.push({
		f: mo,
		k: 0
	}, {
		f: mo,
		k: .36 + .3 * cla,
		t: cla > .3 ? 1 : 5
	}, {
		f: va,
		k: 0
	});
	if (cla > .02) ja.push({
		f: va,
		k: cla,
		t: 9
	});
	else {
		const e = rnd(41);
		for (let k = 0; k < 24; k++) {
			const x = 79.2 + e() * 21.6;
			const y = 4 + e() * 15.6;
			const b = .16 + .24 * e() ** 2;
			ja.push({
				dot: [
					x,
					y,
					b * (.8 + .3 * Math.sin(t * 3 + k * 1.7))
				],
				t: k % 4 ? 1 : 3
			});
			if (k % 9 === 0) ja.push({
				p: [[x - 1, y], [x + 1, y]],
				fino: true,
				t: 1
			}, {
				p: [[x, y - 1], [x, y + 1]],
				fino: true,
				t: 1
			});
		}
		const s = [
			[jx, 22],
			[jx, 18.4],
			[84, 16.8],
			[90, 18.6],
			[96, 17.2],
			[102, 19],
			[102, 22]
		];
		ja.push({
			f: s,
			k: 0
		}, {
			f: s,
			k: .16,
			t: 4
		}, {
			p: s.slice(1, 6),
			fino: true,
			t: 5
		});
	}
	ja.push({
		p: [[90, jy], [90, 22]],
		e: 1.5,
		apaga: true
	}, {
		p: [[90, jy], [90, 22]],
		e: .6,
		t: cla > .3 ? 4 : 5
	}, {
		p: [[jx, 11.55], [102, 11.55]],
		e: 1.5,
		apaga: true
	}, {
		p: [[jx, 11.55], [102, 11.55]],
		e: .6,
		t: cla > .3 ? 4 : 5
	});
	ja.push({
		p: [...va, va[0]],
		e: .5
	}, {
		p: [...mo, mo[0]],
		e: .5,
		t: 1
	}, {
		f: [
			[74, 24.4],
			[106, 24.4],
			[106, 26.4],
			[74, 26.4]
		],
		k: .6,
		t: 1
	});
	const pr = [];
	const an2 = 1.7 * de(t, T1$1.baque, T1$1.baque + .8);
	pr.push({
		f: [
			[34, 16.4],
			[66, 16.4],
			[66, 18.4],
			[34, 18.4]
		],
		k: 0
	}, {
		f: [
			[34, 16.4],
			[66, 16.4],
			[66, 18.4],
			[34, 18.4]
		],
		k: .6,
		t: 1
	}, {
		p: [[34, 18.4], [66, 18.4]],
		fino: true
	});
	for (const x of [38, 62]) pr.push({
		p: [
			[x, 18.4],
			[x, 22.6],
			[x + (x < 50 ? 3 : -3), 18.4]
		],
		e: .5,
		t: 5
	});
	pr.push(...noTom(jarro(40, 16.3, 8.4, 1.5 * tr * Math.sin(t * 47)), 1), ...baldeM(49.4, 14.2, 4.2, 0, {}), ...noTom(jarro(58.4 + an2, 16.3, 10.4, 9 * tr * Math.sin(t * 44)), 2));
	const ca = [];
	const HX = 62;
	const HY = 43.4;
	const h = 45;
	const to = [
		[24, 43.6],
		[101, 43.6],
		[106, 50],
		[18, 50]
	];
	const fr = [
		[18, 50],
		[106, 50],
		[106, 54.6],
		[18, 54.6]
	];
	ca.push({
		f: [
			[16, 55.4],
			[110, 55.4],
			[112, 58.6],
			[14, 58.6]
		],
		k: .7,
		x: true
	}, {
		f: to,
		k: 0
	}, {
		f: to,
		k: .34,
		t: 0
	}, {
		f: fr,
		k: 0
	}, {
		f: fr,
		k: .2,
		t: 5
	});
	for (let k = 0; k < 9; k++) ca.push({
		p: [[22 + k * 10.4, 50], [22 + k * 10.4, 54.6]],
		fino: true,
		t: 5
	});
	ca.push({
		p: [...to, to[0]],
		e: .5
	}, {
		p: [
			[18, 50],
			[18, 54.6],
			[106, 54.6],
			[106, 50]
		],
		e: .5,
		t: 1
	});
	for (const x of [20, 103]) ca.push({
		f: [
			[x, 54.6],
			[x + 3, 54.6],
			[x + 2.6, 57.6],
			[x + .4, 57.6]
		],
		k: .5,
		t: 5
	});
	const tv = [
		[29, 41.6],
		[33, 39.8],
		[41, 39.6],
		[46.4, 41],
		[47, 45],
		[43, 46.6],
		[32, 46.6],
		[28.4, 45]
	];
	ca.push({
		f: tv,
		k: 0
	}, {
		f: tv,
		k: .66,
		t: 1
	}, {
		p: [...tv, tv[0]],
		c: true,
		e: .45
	}, {
		p: [
			[32, 43],
			[37, 42.4],
			[43, 43.4]
		],
		c: true,
		apaga: true,
		fino: true
	});
	const u = de(t, T1$1.senta, T1$1.senta + .72);
	const passa = Math.sin(cl((t - T1$1.senta) / .9) * Math.PI) * 3;
	const resp = Math.sin(t * 2.1) * (1 - u);
	const olha = de(t, T1$1.olha - .2, T1$1.olha + .05);
	const pose = {
		le: [82, 86],
		ld: [86, 88],
		be: [40, 60],
		bd: [40, 60],
		inc: mix(-82 + .8 * resp, 7, u) + passa,
		cab: mix(4, -3, u) - 9 * olha
	};
	const mo1 = [mix(HX - .3 * h, HX - .16 * h, u), mix(42, 44, u)];
	const mo2 = [mix(HX - .25 * h, 69.65, u), mix(44.8, 42, u)];
	const el = noQuadril(HX, HY, h, pose, {
		...DA_MANTA,
		rosto: olha > .5 ? 1 : 0,
		chora: 1 - de(t, T1$1.baque + .1, T1$1.baque + .3),
		pasmo: .55 * de(t, T1$1.senta + .3, T1$1.olha),
		pegaE: [
			mo1[0],
			mo1[1],
			u > .5 ? -1 : 1
		],
		pegaD: [
			mo2[0],
			mo2[1],
			u > .5 ? 1 : -1
		]
	});
	const cb = mix(HX - .17 * h, 62.9, u);
	const alt = mix(HY - .115 * h + .35 * resp, HY - .075 * h, u);
	const co = [
		[cb, 47.8],
		[cb - .6, alt + 1.6],
		[cb + 3, alt],
		[71, 38.8 + .2 * resp],
		[79, 39.8],
		[85, 38.199999999999996],
		[89, 40],
		[90.5, 45.4],
		[92, 51],
		[76, 52],
		[cb + 7, 51.4]
	];
	const cob = [
		{
			f: co,
			k: 0
		},
		{
			f: co,
			k: .42,
			t: 0
		},
		{
			p: [...co, co[0]],
			c: true,
			e: .5
		}
	];
	for (const [a, b] of [
		[.2, .5],
		[.45, .6],
		[.72, .8]
	]) cob.push({
		p: [
			[mix(cb, 90, a), alt + 2.4],
			[mix(cb, 90, (a + b) / 2) + 1, 45.8],
			[mix(cb, 90, b), 50]
		],
		c: true,
		apaga: true,
		fino: true
	});
	cob.push({
		p: Array.from({ length: 25 }, (_, k) => [mix(cb + 2, 90.6, k / 24), 49 + (k % 2 ? .8 : -.8)]),
		apaga: true,
		e: .45
	});
	const pd = [];
	for (let k = 0; k < 90; k++) {
		const s = t - (T1$1.baque + .9 * hash(k, 3) ** 1.5);
		if (s < 0) continue;
		const x = [
			38.5,
			60.5,
			82.5,
			104.5
		][k % 4] + (hash(k, 4) - .5) * 9;
		const y = -2 + (7 + 12 * hash(k, 5)) * s + 4 * s * s;
		if (y > 57) continue;
		pd.push(k % 3 ? {
			dot: [
				x + .5 * Math.sin(s * 3 + k),
				y,
				.14 + .14 * hash(k, 6)
			],
			t: k % 2 ? 5 : 1
		} : {
			p: [[x, y - 1.4], [x, y]],
			fino: true,
			t: 5
		});
	}
	const g = [
		{
			i: pa,
			ferve: 0
		},
		{
			i: ja,
			ferve: 4
		},
		{
			i: pr,
			ferve: 2
		},
		{
			i: ca,
			ferve: 0
		},
		{
			i: el,
			ferve: 2
		},
		{
			i: cob,
			ferve: 3
		},
		{ i: pd }
	];
	const cai = po(t, [{
		l: 70,
		v: [1.5, 7],
		g: .3,
		a: .6,
		d: (x, y) => .62 * (1 - cl((y - TY) / 30)) * de(t, T1$1.baque, T1$1.baque + .35) * (1 - de(t, T1$1.baque + .6, 4.6)) * (x > CX ? 1 : .5)
	}], 5);
	if (t > T1$1.baque) g.push({
		i: [],
		nev: [cai]
	});
	for (const x of g) {
		x.dx = sx;
		x.dy = sy;
	}
	return {
		g,
		luz: .3 * cla,
		escuro: .32 * (1 - cla)
	};
};
const T2$1 = {
	balao: .55,
	portas: [
		1.75,
		2.6,
		3.4
	],
	sai: 4.35
};
const PORTAS2 = [
	4.75,
	1.95,
	-.7
];
const aPalavraVem = (t) => {
	const R = new Risco({
		p: [
			.1,
			1.62,
			-7.5
		],
		yaw: 16,
		pitch: .6,
		f: 122
	});
	const g = [];
	for (const [x, w, hh, s] of [
		[
			14,
			5,
			6.2,
			5
		],
		[
			8.6,
			5.4,
			5.4,
			9
		],
		[
			2.6,
			6,
			6.4,
			14
		],
		[
			-3.6,
			6.2,
			5.6,
			21
		]
	]) R.bota(60 + x, R.caixa(x, 0, 9, x + w, hh, 13, { na: fachada(R, s, 2.6, hh - 2.6, 24, false) }), true);
	for (const [x, w, hh, s] of [
		[
			13.4,
			4,
			3.5,
			3
		],
		[
			10.6,
			2.8,
			3.1,
			4
		],
		[
			7.1,
			3.5,
			3.6,
			5
		],
		[
			3.9,
			3.2,
			3.2,
			6
		],
		[
			.8,
			3.1,
			3.7,
			7
		],
		[
			-2.4,
			3.2,
			3.3,
			8
		]
	]) {
		const at = (u, y) => [
			x + u * w,
			y,
			3
		];
		const i = R.caixa(x, 0, 3, x + w, hh, 8, { fr: .24 });
		const q = rnd(s * 71);
		for (let k = 0; k < 15; k++) {
			const a = q() * .86;
			const y = .2 + q() * (hh - 1.2);
			i.push(...R.r([
				at(a, y),
				at(a + .13, y),
				at(a + .13, y + .2)
			], {
				fino: true,
				t: 4
			}));
		}
		i.push(...R.r(Array.from({ length: 23 }, (_, k) => at(k / 22, hh - (k % 2 ? .52 : .26))), { fino: true }));
		for (let k = 0; k < 5; k++) i.push(...R.f([
			at(.1 + k * .2, hh - .86),
			at(.1 + k * .2, hh - .7),
			at(.15 + k * .2, hh - .7),
			at(.15 + k * .2, hh - .86)
		], .8, 5));
		const jx = s % 2 ? .8 : .1;
		const ja = [
			at(jx, 1.4),
			at(jx, 2.2),
			at(jx + .13, 2.2),
			at(jx + .13, 1.4)
		];
		i.push(...R.f(ja, 0), ...R.r([...ja, ja[0]], { fino: true }), ...R.r([at(jx + .065, 1.4), at(jx + .065, 2.2)], {
			fino: true,
			t: 5
		}));
		R.bota(20 - x * .1, i, true);
	}
	R.o.sort((a, b) => b.d - a.d);
	const ch = [...R.f([
		[
			-20,
			0,
			3
		],
		[
			40,
			0,
			3
		],
		[
			40,
			0,
			-7
		],
		[
			-20,
			0,
			-7
		]
	], 0), ...R.f([
		[
			-20,
			0,
			3
		],
		[
			40,
			0,
			3
		],
		[
			40,
			0,
			-7
		],
		[
			-20,
			0,
			-7
		]
	], .13, 5)];
	for (const z of [
		2.2,
		1,
		-.6,
		-2.4
	]) ch.push(...R.r([[
		-20,
		0,
		z
	], [
		40,
		0,
		z
	]], {
		fino: true,
		t: z > .5 ? 5 : 4
	}));
	for (let x = -8; x < 26; x += 1.5) for (const [k, z0, z1] of [
		[
			0,
			3,
			2.2
		],
		[
			.7,
			2.2,
			1
		],
		[
			.2,
			1,
			-.6
		],
		[
			.9,
			-.6,
			-2.4
		]
	]) ch.push(...R.r([[
		x + k,
		0,
		z0
	], [
		x + k,
		0,
		z1
	]], {
		fino: true,
		t: 4
	}));
	ch.push(...R.r([[
		-20,
		0,
		3
	], [
		40,
		0,
		3
	]], {
		e: .4,
		t: 1
	}));
	g.push({
		i: R.o.flatMap((o) => o.i).filter((q) => q.t !== 6),
		ferve: 0
	}, {
		i: ch,
		ferve: 0
	});
	const pt = [];
	const RS = [
		[POVO$1[2], 1.66],
		[POVO$1[1], 1.76],
		[DA_MANTA, 1.78]
	];
	const quem = [];
	PORTAS2.forEach((x, n) => {
		const a = de(t, T2$1.portas[n], T2$1.portas[n] + .34);
		const w = .52;
		const arco = (z, m = 0) => [
			[
				x - w - m,
				0,
				z
			],
			[
				x - w - m,
				1.6 + m,
				z
			],
			[
				x - w * .6,
				2.02 + m,
				z
			],
			[
				x,
				2.14 + m,
				z
			],
			[
				x + w * .6,
				2.02 + m,
				z
			],
			[
				x + w + m,
				1.6 + m,
				z
			],
			[
				x + w + m,
				0,
				z
			]
		];
		const v = arco(2.98);
		const mo = arco(2.98, .16);
		pt.push(...R.f(mo, 0), ...R.f(mo, .6, 1), ...R.r(mo, { e: .4 }), ...R.f(v, 0));
		const g2 = a * 78 * (Math.PI / 180);
		const fo = arco(0).map(([px, py]) => {
			const d = px - (x - w);
			return [
				x - w + d * Math.cos(g2),
				py,
				3 + d * Math.sin(g2)
			];
		});
		pt.push(...R.f(fo, 0), ...R.f(fo, mix(.4, .2, a), 0), ...R.r([...fo, fo[0]], {
			e: .4,
			t: 1
		}));
		for (const d of [
			.3,
			.55,
			.8
		]) {
			const e = d * 2 * w;
			pt.push(...R.r([[
				x - w + e * Math.cos(g2),
				.05,
				3 + e * Math.sin(g2)
			], [
				x - w + e * Math.cos(g2),
				1.9,
				3 + e * Math.sin(g2)
			]], {
				apaga: true,
				fino: true
			}));
		}
		pt.push(...R.r(v, {
			e: .35,
			t: 1
		}), ...R.f([
			[
				x - w - .2,
				0,
				2.6
			],
			[
				x + w + .2,
				0,
				2.6
			],
			[
				x + w + .2,
				0,
				3
			],
			[
				x - w - .2,
				0,
				3
			]
		], .6, 0));
		const [r, hh] = RS[n];
		const u = de(t, T2$1.portas[n] + .26, T2$1.portas[n] + 1.05);
		if (u <= 0) return;
		const z = mix(3.6, 1.5 - .35 * n, u);
		const q = R.L.ponto([
			x - .1 * u,
			0,
			z
		]);
		if (!q) return;
		const h = hh * q.k;
		const anda2 = u < 1 ? Math.sin(u * Math.PI) : 0;
		const ol = de(t, T2$1.portas[n] + .75, T2$1.portas[n] + 1.1);
		const p = mistura({
			...EM_PE,
			inc: 3 * ol,
			cab: 2 * ol,
			be: [-14, -6],
			bd: [mix(14, 24, ol), mix(6, 44, ol)]
		}, andando(u * 7, 1), .55 * anda2);
		const f = figura(q.x, q.y, h, p, {
			...r,
			rosto: ol > .45 ? 1 : 0,
			pasmo: .7 * ol,
			vento: -.35 + .1 * Math.sin(t * 3 + n)
		});
		quem.push({
			z: q.z,
			i: [{
				f: roda(q.x, q.y, .2 * h, 12, .03 * h),
				k: .7,
				x: true
			}, ...f]
		});
	});
	g.push({
		i: pt,
		ferve: 0
	});
	const fecha = (x) => cl((x - 74) / 34);
	g.push({
		i: [],
		nev: [po(t, [
			{
				l: 170,
				v: [-3, .5],
				g: .42,
				s: 12,
				lisa: true,
				d: (x, y) => 1.15 * suave((x - 66) / 34) + .3 * cl((22 - y) / 30)
			},
			{
				l: 150,
				v: [-5, .6],
				g: .3,
				s: 1,
				d: (x, y) => .34 + 1.1 * fecha(x) - .012 * (y - 10)
			},
			{
				l: 84,
				v: [-9, 1],
				g: .4,
				s: 4,
				d: (x, y) => .08 + 1.3 * fecha(x) + .16 * cl((y - 40) / 14)
			}
		])]
	});
	quem.sort((a, b) => b.z - a.z);
	g.push({
		i: quem.flatMap((q) => q.i),
		ferve: 2
	});
	g.push({
		i: [],
		nev: [po(t, [{
			l: 120,
			v: [-17, 2],
			g: .46,
			s: 7,
			d: (x, y) => .13 + .62 * cl((x - 88) / 34) + .22 * cl((y - 47) / 12)
		}])]
	});
	const gr = [];
	for (let k = 0; k < 90; k++) gr.push({
		dot: [
			((hash(k, 1) * 140 - t * (6 + 9 * hash(k, 3))) % 140 + 140) % 140 - 10,
			(hash(k, 2) * 74 + t * (1.5 + 2 * hash(k, 4))) % 74 - 12,
			.13 + .13 * hash(k, 5)
		],
		t: k % 3 ? 5 : 1
	});
	g.push({ i: gr });
	const v = (t - T2$1.balao) / (T2$1.sai - T2$1.balao);
	const xw = mix(11.4, -4.6, v);
	const q = R.L.ponto([
		xw,
		1.5 + .05 * Math.sin(t * 2.6),
		mix(1.6, -.7, cl(v))
	]);
	const b = [];
	if (q && v > -.12 && v < 1.15) {
		const s = .094 * q.k;
		const dir = q.x + 4 * s;
		const fio = Array.from({ length: 12 }, (_, k) => {
			const m = k / 11;
			return [dir + m * 31 * s, q.y + 4.4 * s * m + 2.6 * m * Math.sin(m * 6.4 - t * 6.5)];
		});
		b.push({
			w: HISTORIA3_BALAO1,
			x: q.x,
			y: q.y,
			tx: 0,
			ty: 0,
			s,
			livre: true,
			fio,
			some: (x, y) => cl((x - 84 + 14 * (ruido(x / 90 + t * .05, y / 60) - .5) * 2) / 26)
		});
	}
	return {
		g,
		b,
		dia: .25,
		escuro: .06
	};
};
// src/ui/conto/noitefeita.ts
const TAU$8 = Math.PI * 2;
const HOMEM = {
	...MENINO,
	crianca: false,
	saia: .12,
	listras: 1,
	cheio: .7
};
const SEM_FAIXA = {
	...HOMEM,
	faixa: false
};
const VIZINHO = {
	saia: .1,
	listras: 2,
	cabelo: "curto",
	barba: true,
	cheio: .3
};
const FILHA = {
	crianca: true,
	saia: .16,
	listras: 1,
	cabelo: "solto",
	cheio: .7
};
const comFaixaNoPulso = (x, y, h, p, r, t) => {
	const m = [];
	const f = figura(x, y, h, p, r, m);
	const [a, b] = m[1];
	const e = Math.max(.45, .03 * h);
	const q = (k) => [
		[a + .004 * h, b - .03 * h],
		[a + (.012 + .022 * k) * h, b + .06 * h],
		[a + (.004 + .036 * k + .016 * Math.sin(t * 3.2 + k * 1.3)) * h, b + (.17 - .035 * k) * h]
	];
	const o = [];
	for (const k of [0, 1]) o.push({
		p: q(k),
		c: true,
		e: e * 2.2,
		apaga: true
	});
	for (const k of [0, 1]) o.push({
		p: q(k),
		c: true,
		e,
		t: 3
	});
	o.push({
		f: roda(a + .006 * h, b - .03 * h, .021 * h, 8),
		k: 0
	}, {
		p: [[a - .028 * h, b - .035 * h], [a + .028 * h, b - .035 * h]],
		e: e * 2.4,
		apaga: true
	}, {
		p: [[a - .026 * h, b - .035 * h], [a + .026 * h, b - .035 * h]],
		e: e * 1.5,
		t: 3
	}, {
		f: roda(a + .006 * h, b - .03 * h, .014 * h, 8),
		k: 1,
		t: 3
	});
	return [...f, ...o];
};
const vira = (i, ang, x, y, dx = 0, dy = 0) => {
	const c = Math.cos(ang * Math.PI / 180);
	const s = Math.sin(ang * Math.PI / 180);
	const w = (q) => [x + dx + (q[0] - x) * c - (q[1] - y) * s, y + dy + (q[0] - x) * s + (q[1] - y) * c];
	return i.map((q) => "dot" in q ? {
		...q,
		dot: [...w([q.dot[0], q.dot[1]]), q.dot[2]]
	} : "f" in q ? {
		...q,
		f: q.f.map(w)
	} : "p" in q ? {
		...q,
		p: q.p.map(w)
	} : q);
};
const acima = (i, y) => {
	const o = [];
	const m = (a, b) => {
		const u = (y - a[1]) / (b[1] - a[1]);
		return [mix(a[0], b[0], u), y];
	};
	for (const q of i) if ("dot" in q) {
		if (q.dot[1] < y) o.push(q);
	} else if ("f" in q) {
		const f = [];
		q.f.forEach((a, k) => {
			const b = q.f[(k + 1) % q.f.length];
			if (a[1] <= y) f.push(a);
			if (a[1] <= y !== b[1] <= y) f.push(m(a, b));
		});
		if (f.length > 2) o.push({
			...q,
			f
		});
	} else if ("p" in q) {
		let l = [];
		const fecha = () => {
			if (l.length > 1) o.push({
				...q,
				p: l
			});
			l = [];
		};
		q.p.forEach((a, k) => {
			if (a[1] <= y) l.push(a);
			const b = q.p[k + 1];
			if (b && a[1] <= y !== b[1] <= y) {
				l.push(m(a, b));
				if (b[1] > y) fecha();
			}
		});
		fecha();
	}
	return o;
};
const corda$2 = (r, ponta, mi = .2, contraluz = false, emenda = 0) => {
	const o = [{
		f: tubo(emenda ? r.slice(emenda) : r)(.75),
		k: 0
	}, contraluz ? {
		f: tubo(r)(.1),
		k: 0
	} : {
		f: tubo(r)(0),
		k: 1,
		t: 3
	}];
	let d = 0;
	const l = 1;
	for (let k = 1; k < r.length; k++) {
		const [a, b] = [r[k - 1], r[k]];
		const s2 = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-6;
		d += s2;
		const w = b[2];
		if (d < w * 1.05) continue;
		d = 0;
		const ux = (b[0] - a[0]) / s2;
		const uy = (b[1] - a[1]) / s2;
		const at = (m, n) => [b[0] + ux * m * w - uy * n * w * l, b[1] + uy * m * w + ux * n * w * l];
		o.push({
			p: [
				at(-.85, 1),
				at(-.35, .4),
				at(.35, -.4),
				at(.85, -1)
			],
			c: true,
			...contraluz ? { t: 3 } : { apaga: true },
			e: mi + .17 * w
		});
	}
	if (ponta) {
		const f = r[r.length - 1];
		const g = r[r.length - 3];
		const a = Math.atan2(f[1] - g[1], f[0] - g[0]);
		const w = f[2];
		const at = (m, n) => [f[0] + Math.cos(a) * m * w - Math.sin(a) * n * w, f[1] + Math.sin(a) * m * w + Math.cos(a) * n * w];
		for (const n of [
			-.55,
			-.2,
			.2,
			.55
		]) o.push({
			p: [at(.6, n), at(2.5 - .5 * Math.abs(n), n * 1.15)],
			e: .3 * w,
			t: 3
		});
		const no = (m) => Array.from({ length: 14 }, (_, k) => {
			const b = k / 14 * Math.PI * 2;
			return at(.2 + Math.cos(b) * (1.05 + m), Math.sin(b) * (1.5 + m));
		});
		o.push({
			f: no(.75 / w),
			k: 0
		}, contraluz ? {
			f: no(0),
			k: .1
		} : {
			f: no(0),
			k: 1,
			t: 3
		});
		for (const m of [-.25, .5]) o.push({
			p: [
				at(m - .3, -1.25),
				at(m + .1, 0),
				at(m + .5, 1.2)
			],
			c: true,
			...contraluz ? { t: 3 } : { apaga: true },
			e: mi + .17 * w
		});
	}
	return o;
};
const poeira = (x, y, w, s, o = {}) => {
	const vida = o.vida ?? .8;
	if (s < 0 || s > vida) return [];
	const u = s / vida;
	const q = rnd((o.sd ?? 1) * 53 + 7);
	return Array.from({ length: o.n ?? 12 }, (_, k) => {
		const a = q() * 2 - 1;
		const r = (o.r ?? 2) * (.35 + .9 * u) * (.6 + .7 * q());
		return {
			f: roda(x + a * w * (.7 + .6 * u), y - (o.sobe ?? 4) * u * q() - .3 * r, r, 9, r * .75),
			k: (o.k ?? .55) * (1 - u),
			t: k % 3 ? o.t ?? 1 : 5,
			v: true
		};
	});
};
const ACENO = 3.3;
const SOLTA = 3.8;
const BX = 81;
const BY = 40.6;
const BRX = 28;
const BRY = 7;
const PIV = [53.4, 39.6];
const beira$2 = (a, b, n = 20) => Array.from({ length: n + 1 }, (_, k) => {
	const g = mix(a, b, k / n);
	return [BX + Math.cos(g) * BRX, BY + Math.sin(g) * BRY];
});
const aTabua = (t) => {
	const s = t - SOLTA;
	const v = .1 + .9 * sopro$2(t, 0);
	const ceu = [
		...sol(103, 15.5, 5.6, t),
		...nuvens(t * 1.4 + 30),
		...passaros(t, 24, 6, 5, 1.2, 3.2)
	];
	const lo = [];
	const serra = [
		[-6, 24.5],
		[10, 21],
		[24, 22.8],
		[40, 20.4],
		[58, 23.4],
		[72, 22.2],
		[92, 24],
		[110, 20.8],
		[126, 23],
		[126, 34],
		[-6, 34]
	];
	lo.push({
		f: serra,
		k: 0
	}, {
		f: serra,
		k: .12,
		t: 4
	}, {
		p: serra.slice(0, 9),
		c: true,
		t: 4
	});
	const q = rnd(812);
	for (let r = 0; r < 3; r++) for (let x = -4 + r * 2; x < 124; x += 3.6 + q() * 2.4) {
		const w = 2.6 + q() * 2;
		const y = 26.4 + r * 1.9;
		const h = 1.4 + q() * 1.8;
		const f = [
			[x, y],
			[x, y - h],
			[x + w, y - h],
			[x + w, y]
		];
		lo.push({
			f,
			k: 0
		}, {
			f,
			k: .12 + .06 * r,
			t: 4
		}, {
			p: f,
			fino: true,
			t: r > 1 ? 5 : 4
		});
		if (q() < .35) lo.push({
			dot: [
				x + w * .5,
				y - h * .45,
				.24
			],
			t: 6
		});
	}
	for (const x of [
		14,
		52,
		118
	]) lo.push({
		p: Array.from({ length: 6 }, (_, k) => [x + .8 * Math.sin(k * 1.3 - t * 1.6) * (.3 + k * .2) + k * .7, 25 - k * 2]),
		c: true,
		fino: true,
		t: 4
	});
	const TY = 30.4;
	const TB = 50.6;
	const tp = [
		[-6, TY],
		[126, TY],
		[126, TB],
		[-6, TB]
	];
	const te = [
		{
			f: tp,
			k: 0
		},
		{
			f: tp,
			k: .36,
			t: 0
		},
		{
			p: [[-6, TY], [126, TY]],
			e: .7
		}
	];
	const junta = [];
	for (const [y, n] of [
		[33.2, 0],
		[37, 1],
		[42.4, 0]
	]) junta.push({
		p: [[-6, y], [126, y]],
		apaga: true,
		fino: true
	});
	for (let r = 0; r < 4; r++) {
		const a = [
			TY,
			33.2,
			37,
			42.4
		][r];
		const b = [
			33.2,
			37,
			42.4,
			TB
		][r];
		for (let k = -5; k < 6; k++) {
			const m = (k + r % 2 * .5) * 17;
			const xa = 60 + m * (.78 + (a - TY) * .011);
			const xb = 60 + m * (.78 + (b - TY) * .011);
			junta.push({
				p: [[xa, a], [xb, b]],
				apaga: true,
				fino: true
			});
		}
	}
	te.push(...junta);
	const fr = [
		{
			f: [
				[-6, TB],
				[126, TB],
				[126, 64],
				[-6, 64]
			],
			k: 0
		},
		{
			f: [
				[-6, TB],
				[126, TB],
				[126, 64],
				[-6, 64]
			],
			k: .13,
			t: 5
		},
		{
			p: [[-6, TB], [126, TB]],
			e: .9
		},
		{
			p: Array.from({ length: 67 }, (_, k) => [-6 + k * 2, TB + (k % 2 ? 3.4 : 1.5)]),
			t: 1
		},
		{
			p: [[-6, 55.6], [126, 55.6]],
			fino: true,
			t: 5
		}
	];
	for (let k = 0; k < 9; k++) fr.push({
		p: [[-4 + k * 15, 55.6], [-4 + k * 15, 64]],
		fino: true,
		t: 5
	});
	const bo = [];
	const lab = roda(BX, BY, 30, 40, 7.9);
	bo.push({
		f: lab,
		k: 0
	}, {
		f: lab,
		k: .7,
		t: 1
	}, {
		p: lab,
		e: .5
	}, {
		f: roda(BX, BY, BRX, 40, BRY),
		k: 0
	});
	const fundo = beira$2(Math.PI, TAU$8, 18);
	for (let k = 0; k <= 18; k += 1) {
		const a = fundo[k];
		bo.push({
			p: [a, [a[0] + (BX - a[0]) * .03, a[1] + 1.4 + 1.1 * Math.sin(k / 18 * Math.PI)]],
			fino: true,
			t: 5
		});
	}
	bo.push({
		p: fundo.map(([a, b], k) => [a, b + 1.4 + 1.1 * Math.sin(k / 18 * Math.PI)]),
		c: true,
		fino: true,
		t: 5
	}, {
		p: roda(BX, BY, BRX, 40, BRY),
		e: .8
	});
	for (let k = 0; k < 22; k++) {
		const g = k / 22 * TAU$8 + .1;
		bo.push({
			p: [[BX + Math.cos(g) * BRX, BY + Math.sin(g) * BRY], [BX + Math.cos(g) * 30, BY + Math.sin(g) * 7.9]],
			apaga: true,
			fino: true
		});
	}
	const arco = beira$2(0, Math.PI, 26);
	const ca = [
		...arco,
		[52.8, TB],
		[109.2, TB]
	];
	const arL = Array.from({ length: 27 }, (_, k) => {
		const g = k / 26 * Math.PI;
		return [BX + Math.cos(g) * 30, BY + Math.sin(g) * 7.9];
	});
	const perto = [
		{
			f: ca,
			k: 0
		},
		{
			f: ca,
			k: .36,
			t: 0
		},
		{
			f: [...arco, ...[...arL].reverse()],
			k: 0
		},
		{
			f: [...arco, ...[...arL].reverse()],
			k: .7,
			t: 1
		},
		{
			p: arco,
			e: .8
		},
		{
			p: arL,
			e: .5
		},
		...fr
	];
	const es = [];
	for (const x of [5, 9.4]) es.push({
		p: [[x, 33], [x + .2, 21.5]],
		e: 1.5,
		apaga: true
	}, {
		p: [[x, 33], [x + .2, 21.5]],
		e: .75
	});
	for (const y of [
		23.4,
		26.2,
		29
	]) es.push({
		p: [[4.8, y], [9.6, y]],
		e: .5
	});
	const espia = acima(figura(7.3, 44, 22, {
		...EM_PE,
		inc: 3,
		cab: 4 * Math.sin(t * .9)
	}, {
		...POVO$1[0],
		rosto: 1,
		vento: v
	}), 30.2);
	const cor = [];
	{
		const r = [];
		for (let k = 0; k <= 70; k++) {
			const a = .5 + k / 35 * TAU$8;
			const q8 = 3 + k / 70 * 5;
			r.push([
				9.5 + Math.cos(a) * q8,
				45.6 + Math.sin(a) * q8 * .48,
				.55
			]);
		}
		const f = r[r.length - 1];
		for (const [x, y] of [
			[2.6, .9],
			[6, -.4],
			[9.5, -1.2],
			[13, -.2],
			[16, .7]
		]) r.push([
			f[0] + x,
			f[1] + y,
			.55
		]);
		cor.push({
			f: roda(9.5, 45.8, 9, 22, 4.4),
			k: 0
		}, ...corda$2(r, true, .12));
	}
	const gira = s <= 0 ? .5 * Math.sin(t * 5.3) * (.4 + .6 * de(t, 0, .5)) * (t > ACENO ? 1.4 : 1) * .6 : 60 * cl(s / .45) ** 1.7;
	const esc = s > .06 ? 330 * (s - .06) ** 2 : 0;
	const D0 = 9 - PIV[0];
	const D1 = 77.5 - PIV[0];
	const at = (d, n) => {
		const g = gira * Math.PI / 180;
		return [PIV[0] + (d + esc) * Math.cos(g) - n * Math.sin(g), PIV[1] + (d + esc) * Math.sin(g) + n * Math.cos(g)];
	};
	const ta = [];
	if (esc < 60) {
		const cima = [
			at(D0 + 1.4, -2.3),
			at(D1 + 1.2, -2.3),
			at(D1, 0),
			at(D0, 0)
		];
		const lado = [
			at(D0, 0),
			at(D1, 0),
			at(D1, 1.7),
			at(D0, 1.7)
		];
		const ponta = [
			at(D1, 0),
			at(D1 + 1.2, -2.3),
			at(D1 + 1.2, -.7),
			at(D1, 1.7)
		];
		const tudo = [
			at(D0 - .5, 2.3),
			at(D0 - .5, -.2),
			at(D0 + 1.2, -2.9),
			at(D1 + 1.8, -2.9),
			at(D1 + 1.8, -.4),
			at(D1 + .2, 2.3)
		];
		ta.push({
			f: tudo,
			k: 0
		}, {
			f: cima,
			k: .9,
			t: 1
		}, {
			f: lado,
			k: .42,
			t: 1
		}, {
			f: ponta,
			k: .3,
			t: 5
		});
		for (const [a, b, n] of [
			[
				.05,
				.36,
				-1.5
			],
			[
				.42,
				.8,
				-.9
			],
			[
				.2,
				.5,
				-.6
			],
			[
				.66,
				.97,
				-1.7
			]
		]) ta.push({
			p: [at(mix(D0, D1, a), n), at(mix(D0, D1, b), n + .1)],
			apaga: true,
			fino: true
		});
		for (const u of [.03, .97]) ta.push({
			p: [at(mix(D0, D1, u), .2), at(mix(D0, D1, u), 1.5)],
			apaga: true,
			fino: true
		});
		ta.push({
			p: [...cima, cima[0]],
			e: .5
		}, {
			p: [
				at(D0, 0),
				at(D0, 1.7),
				at(D1, 1.7),
				at(D1 + 1.2, -.7)
			],
			e: .5
		});
	}
	const ergue = s <= 0 ? 0 : cl(s / .16);
	const no = (n) => {
		const u = cl((t - ACENO - n * .02) / .44);
		return Math.sin(u * Math.PI);
	};
	const H4 = 27.5;
	const quatro = [];
	const maos = [];
	for (const [n, [x, r]] of [
		[15.6, POVO$1[2]],
		[26, POVO$1[3]],
		[36.4, {
			...POVO$1[0],
			listras: 1
		}],
		[46.8, VIZINHO]
	].entries()) {
		const viz = n === 3;
		const rosto = t > 1.9 + n * .12 && t < 3.95 + n * .03 && (viz || n === 1 && t < 2.6) ? -1 : 1;
		const a = no(n);
		const po = {
			le: [-8, -4],
			ld: [8, 4],
			be: [mix(-16, -26, ergue), mix(-4, -168, ergue)],
			bd: [mix(16, 26, ergue), mix(4, 168, ergue)],
			inc: rosto * (2 + 3.5 * a) - 2.5 * ergue * rosto,
			cab: rosto * (17 * a + 4 * de(t, 4.05, 4.5))
		};
		const f = figura(x, 48.9 + .8 * a - .5 * ergue, H4, po, {
			...r,
			rosto,
			aberta: true,
			vento: .7 * sopro$2(t, x * 2) + .1
		});
		const colo = chapa([
			[x - 6, 40.9],
			[x - 5.7, 38.2],
			[x - 2.7, 36],
			[x + 2.7, 36],
			[x + 5.7, 38.2],
			[x + 6, 40.9],
			[x + 2.5, 41.4],
			[x, 40.5],
			[x - 2.5, 41.4]
		], 1);
		quatro.push(...uniao([colo], {
			k: r.cheio ?? .5,
			e: .36,
			halo: .4
		}), {
			p: [[x, 40.4], [x, 37.8]],
			apaga: true,
			fino: true
		});
		quatro.push(...acima(f, 37.4));
		maos.push(...acima(f, 41.2).filter((q) => ("f" in q ? q.f : "p" in q ? q.p : [[0, 0]]).some((c) => c[1] > 37) && ("f" in q ? q.f : "p" in q ? q.p : [[0, 0]]).every((c) => Math.abs(c[0] - x) > 2.7)));
	}
	const el = [];
	const hx = 74.2;
	const HH = 27.5;
	if (s < .75) {
		const b = 5 * Math.sin(t * 3.1) + 3 * Math.sin(t * 7.7);
		const po = {
			le: [-7, -4],
			ld: [8, 3],
			be: [-84 - b, -92 - b * 1.3],
			bd: [84 - b, 93 - b * 1.3],
			inc: .35 * b * .6,
			cab: -2
		};
		if (s <= 0) {
			const p = at(hx - PIV[0], -1.1);
			el.push(...figura(p[0], p[1], HH, po, {
				...SEM_FAIXA,
				aberta: true,
				rosto: t > 3.05 && t < 3.3 ? 0 : -1,
				vento: v * 1.1
			}));
		} else {
			const c = cl(s / .3);
			const cai = mistura(po, {
				le: [-34, -70],
				ld: [30, 62],
				be: [-142, -166],
				bd: [140, 162],
				inc: -4,
				cab: -8
			}, c);
			const p = at(hx - PIV[0], -1.1);
			const x = hx + 2.2 * s;
			const y = s < .14 ? p[1] : 40.6 + 105 * (s - .1) ** 2 + 4 * s;
			el.push(...vira(figura(x, y, HH, cai, {
				...SEM_FAIXA,
				aberta: true,
				rosto: -1,
				vento: .2
			}), 7 * c, x, y - 12));
		}
	}
	const po = [...poeira(PIV[0] + 1, PIV[1] + .5, 4, s - .05, {
		n: 9,
		r: 1.4,
		vida: .7,
		sobe: 5
	}), ...poeira(28, 39.5, 12, s, {
		n: 8,
		r: .9,
		vida: .5,
		sobe: 4,
		sd: 3
	})];
	if (s > .8) for (let k = 0; k < 14; k++) {
		const u = (hash(k, 4) + (s - .8) * .45) % 1;
		po.push({
			dot: [
				BX + (hash(k, 9) - .5) * 38,
				39.6 - 13 * u,
				.2 * (1 - u) + .08
			],
			t: 1
		});
	}
	return {
		g: [
			{
				i: ceu,
				ferve: 3,
				t: 0
			},
			{
				i: lo,
				ferve: 0
			},
			{
				i: [...espia, ...es],
				ferve: 3
			},
			{
				i: te,
				ferve: 0
			},
			{
				i: bo,
				ferve: 0
			},
			{
				i: cor,
				ferve: 0
			},
			{
				i: quatro,
				ferve: 2
			},
			{
				i: ta,
				ferve: s > 0 ? 1 : 4
			},
			{
				i: maos,
				ferve: 2
			},
			{
				i: el,
				ferve: 2
			},
			{
				i: perto,
				ferve: 0
			},
			{ i: po }
		],
		dia: .62
	};
};
const negro = (i) => i.flatMap((q) => "f" in q ? q.k > 0 && !q.x ? [{
	f: q.f,
	k: 0
}] : [] : "p" in q && !q.apaga && q.e ? [{
	...q,
	apaga: true
}] : []);
const aSubida = (t) => {
	const ce = [];
	for (const [y0, k, m] of [
		[
			-10,
			.1,
			5
		],
		[
			3,
			.2,
			5
		],
		[
			12,
			.34,
			5
		],
		[
			20,
			.36,
			1
		],
		[
			27,
			.5,
			1
		],
		[
			34,
			.64,
			0
		]
	]) {
		const f = [
			[-6, y0],
			...Array.from({ length: 12 }, (_, n) => [n * 12 - 6, y0 + .9 * Math.sin(n * 2.3 + y0)]),
			[126, 60],
			[-6, 60]
		];
		ce.push({
			f,
			k: 0
		}, {
			f,
			k,
			t: m
		});
	}
	ce.push(...nuvens(t * 1.2 + 24).map((q) => ({ ...q })));
	const sx = 47;
	const sy = 34;
	for (let k = 0; k < 22; k++) {
		const a = Math.PI + k / 21 * Math.PI;
		const l0 = 10 + k % 2 * 1.5;
		const l1 = l0 + 5 + 5 * hash(k, 3) + Math.sin(t * 2 + k);
		ce.push({
			p: [[sx + Math.cos(a) * l0, sy + Math.sin(a) * l0], [sx + Math.cos(a) * l1, sy + Math.sin(a) * l1]],
			e: k % 2 ? .35 : .6,
			t: 2
		});
	}
	ce.push({
		f: roda(sx, sy, 9.4, 30),
		k: 0
	}, {
		f: roda(sx, sy, 8, 30),
		k: 1,
		t: 3
	});
	ce.push(...passaros(t, 12, 5, 6, 1.4, 4));
	const ca = [];
	const A = [[68, 3.5], [67.6, 45]];
	const B = [[92, .5], [91.6, 48]];
	const C = [[131, 5], [131, 46]];
	const f1 = [
		A[0],
		B[0],
		B[1],
		A[1]
	];
	const f2 = [
		B[0],
		C[0],
		C[1],
		B[1]
	];
	ca.push({
		f: f1,
		k: 0
	}, {
		f: f2,
		k: 0
	}, {
		f: f1,
		k: .07,
		t: 5
	});
	const em = (f, u, v) => {
		const a = [mix(f[0][0], f[1][0], u), mix(f[0][1], f[1][1], u)];
		const b = [mix(f[3][0], f[2][0], u), mix(f[3][1], f[2][1], u)];
		return [mix(b[0], a[0], v), mix(b[1], a[1], v)];
	};
	for (const f of [f1, f2]) {
		for (let n = 1; n < 12; n++) ca.push({
			p: [em(f, 0, n / 12), em(f, 1, n / 12)],
			fino: true,
			t: 4
		});
		for (let n = 0; n < 12; n++) for (let m = 0; m < 6; m++) {
			const u = (m + n % 2 * .5 + .2) / 6.2;
			if (u < .98) ca.push({
				p: [em(f, u, n / 12), em(f, u, (n + 1) / 12)],
				fino: true,
				t: 4
			});
		}
	}
	const pip = (f, u, v) => {
		const c = Array.from({ length: 23 }, (_, k) => em(f, u + Math.cos(k / 22 * TAU$8) * .1, v + Math.sin(k / 22 * TAU$8) * .065));
		ca.push({
			f: c,
			k: 0
		}, {
			p: c,
			e: .5,
			t: 1
		});
	};
	for (const [u, v] of [[.27, .78], [.72, .34]]) pip(f1, u, v);
	for (const [u, v] of [
		[.24, .8],
		[.5, .55],
		[.76, .3]
	]) pip(f2, u, v);
	ca.push({
		p: [
			A[0],
			B[0],
			C[0]
		],
		e: .6,
		t: 1
	}, {
		p: [A[0], A[1]],
		e: 1.1,
		t: 3
	}, {
		p: [B[0], B[1]],
		e: .7,
		t: 1
	}, {
		p: [
			A[1],
			B[1],
			C[1]
		],
		e: .5,
		t: 5
	});
	const chao = (x) => 56.5 - 9.5 * cl((x + 6) / 78) ** 1.2;
	const te = [];
	const lin = Array.from({ length: 23 }, (_, k) => {
		const x = -6 + k * 6;
		return [x, chao(x)];
	});
	te.push({
		f: [
			...lin,
			[126, 64],
			[-6, 64]
		],
		k: 0
	}, {
		f: [
			...lin,
			[126, 64],
			[-6, 64]
		],
		k: .07,
		t: 5
	}, {
		p: lin,
		c: true,
		e: .55,
		t: 1
	});
	for (let k = 0; k < 38; k++) {
		const x = hash(k, 8) * 126 - 3;
		const y = chao(x) + 2 + 14 * hash(k, 9);
		te.push({
			p: [
				[x - .7, y - 1.1],
				[x, y],
				[x + .5, y - 1.4]
			],
			c: true,
			fino: true,
			t: 5
		});
	}
	const an = 2.1 * t;
	const G = [];
	const anda = (x, h, r, f, o = {}, m) => {
		const p = andando(x * 1.15 + f, 1);
		return negro(figura(x, chao(x) + .25, h, {
			...p,
			inc: 6
		}, {
			...r,
			rosto: 1,
			vento: -.35 + .12 * Math.sin(t * 5 + f),
			...o
		}, m));
	};
	const hx = 58.5 + an;
	const hy = chao(hx);
	const da = [hx - 4.4, hy - 6.8];
	G.push(...anda(hx - 8, 11.2, FILHA, 1.4, { pegaD: [
		da[0],
		da[1],
		1
	] }), ...anda(hx, 17.4, HOMEM, .2, { pegaE: [
		da[0],
		da[1],
		-1
	] }));
	const fx = hx + .9;
	const fy = hy - 15.7;
	G.push({
		p: [[fx - 1.1, fy - .1], [fx + 1, fy - .35]],
		e: .9,
		t: 3
	}, ...[0, 1].flatMap((n) => {
		const p = [
			[fx - 1.1, fy - .1],
			[fx - 3.2, fy - .5 + n * 1.3 + .5 * Math.sin(t * 6 + n)],
			[fx - 5.8, fy - .9 + n * 2.6 + .9 * Math.sin(t * 6 - 1 + n)]
		];
		return [{
			p,
			c: true,
			e: 1.7,
			apaga: true
		}, {
			p,
			c: true,
			e: .75,
			t: 3
		}];
	}));
	const X = (n) => 41 + an - Math.min(n, 2.4) * 5.6 - Math.max(0, n - 2.4) * 8.6;
	const H = [
		16.4,
		16,
		16.6,
		15.8,
		16.2,
		15.6,
		16.5,
		16,
		16.3,
		15.7,
		16.4
	];
	const RS = [
		VIZINHO,
		POVO$1[2],
		POVO$1[1],
		POVO$1[0],
		POVO$1[3]
	];
	const esc = [[X(-.6), chao(X(-.6)) - 14.6], [X(2.45), chao(X(2.45)) - 14]];
	const ex = (u, v) => [mix(esc[0][0], esc[1][0], u) + .3 * v, mix(esc[0][1], esc[1][1], u) - 3 * v];
	for (let n = 0; n < 11; n++) {
		const x = X(n);
		if (x < -10) continue;
		const y = chao(x);
		G.push(...anda(x, H[n], RS[n % 5], n * 2.3, n < 3 ? {
			pegaD: [
				x + .8,
				y - H[n] * .86,
				1
			],
			pegaE: [
				x - .7,
				y - H[n] * .86,
				-1
			]
		} : { pegaD: [
			x + .9,
			y - H[n] * .8,
			1
		] }));
	}
	for (const v of [0, 1]) G.push({
		p: [ex(0, v), ex(1, v)],
		e: .85,
		apaga: true
	});
	for (let k = 0; k < 15; k++) G.push({
		p: [ex((k + .5) / 15, 0), ex((k + .5) / 15, 1)],
		e: .6,
		apaga: true
	});
	const co = [];
	const W6 = .95;
	const liga = (a, b, d) => {
		for (let k = 0; k <= 8; k++) {
			const u = k / 8;
			co.push([
				mix(a[0], b[0], u),
				mix(a[1], b[1], u) + d * 4 * u * (1 - u),
				W6
			]);
		}
	};
	const om6 = (n) => {
		const x = X(n);
		return [x, chao(x) - H[n] * .79];
	};
	const p0 = om6(3);
	liga([p0[0] + 2.6 + .4 * Math.sin(t * 4), p0[1] + 8.6], [p0[0] + 1.2, p0[1] + .2], 0);
	for (let n = 3; n < 10; n++) liga(om6(n), om6(n + 1), 5.4 + .5 * Math.sin(t * 5 + n));
	co.reverse();
	G.push(...corda$2(co, true, .22, true));
	return {
		g: [
			{
				i: ce,
				ferve: 4
			},
			{
				i: ca,
				ferve: 0
			},
			{
				i: te,
				ferve: 0
			},
			{
				i: G,
				ferve: 2,
				treme: .06
			}
		],
		dia: .8
	};
};
const doisNos = (t) => {
	const Y = 59;
	const g = [];
	const pa = [{
		f: [
			[-6, -12],
			[126, -12],
			[126, 50],
			[-6, 50]
		],
		k: .1,
		t: 5
	}];
	for (let r = 0; r < 7; r++) {
		const y = -12 + r * 9;
		pa.push({
			p: [[-6, y], [126, y]],
			fino: true,
			t: 5
		});
		for (let k = -1; k < 6; k++) {
			const x = k * 25 + r % 2 * 12.5;
			pa.push({
				p: [[x, y], [x, y + 9]],
				fino: true,
				t: 5
			});
		}
	}
	pa.push({
		f: roda(14, -4, 17, 34),
		k: 0
	}, {
		p: roda(14, -4, 17, 34),
		e: .7,
		t: 1
	}, {
		p: roda(14, -4, 15.4, 34).slice(18, 33),
		fino: true,
		t: 5
	});
	pa.push({
		f: [
			[-6, 50],
			[126, 50],
			[126, 64],
			[-6, 64]
		],
		k: 0
	}, {
		f: [
			[-6, 50],
			[126, 50],
			[126, 64],
			[-6, 64]
		],
		k: .3,
		t: 5
	}, {
		p: [[-6, 50], [126, 50]],
		e: .6
	});
	const es = [];
	const E = (u, v) => [mix(100, 108, u) + v * 9, mix(58, -14, u)];
	for (const v of [0, 1]) es.push({
		p: [E(0, v), E(1, v)],
		e: 2.6,
		apaga: true
	}, {
		p: [E(0, v), E(1, v)],
		e: 1.4,
		t: 1
	});
	for (let k = 0; k < 11; k++) es.push({
		p: [E((k + .4) / 11, 0), E((k + .4) / 11, 1)],
		e: 1.8,
		apaga: true
	}, {
		p: [E((k + .4) / 11, 0), E((k + .4) / 11, 1)],
		e: .9,
		t: 1
	});
	const tr = [
		...figura(8, 56, 47, {
			...EM_PE,
			cab: 7,
			inc: 2
		}, {
			...POVO$1[2],
			rosto: 1,
			vento: sopro$2(t, 4)
		}),
		...figura(22, 55, 45, {
			...EM_PE,
			cab: 8
		}, {
			...POVO$1[1],
			rosto: 1,
			vento: sopro$2(t, 22)
		}),
		...figura(92, 56, 47, {
			...EM_PE,
			cab: -9,
			inc: -2
		}, {
			...VIZINHO,
			rosto: -1,
			vento: sopro$2(t, 90),
			pegaD: [
				102,
				27,
				1
			]
		})
	];
	g.push({
		i: pa,
		ferve: 0
	}, {
		i: es,
		ferve: 0
	}, {
		i: tr.map((q) => q.t === void 0 || q.t < 4 ? {
			...q,
			t: 5
		} : q),
		ferve: 3
	});
	const solta = t > 1;
	const ca = de(t, 1, 1.5);
	const no1 = Math.sin(cl((t - 1.55) / .42) * Math.PI);
	const no2 = Math.sin(cl((t - 2.38) / .4) * Math.PI);
	const pux = Math.max(no1, no2);
	const vai = suave((t - 3) / .55);
	const KX = 44;
	const H = 66;
	const FX = 78.5;
	const FH = 45;
	const W = [64.6 + .4 * vai, 31 + .3 * Math.sin(t * 2.2) + 1.2 * vai];
	const baixa = 7 * de(t, 1.2, 1.6) + 5 * vai;
	const nuca = [42 + .7 * Math.sin(t * 13) * (t > .35 ? 1 : .2), 7.2];
	let mE;
	let mD;
	if (!solta) {
		const u = suave(t / .38);
		mE = [
			mix(40, nuca[0] - .8, u),
			mix(40, nuca[1] + 1.4, u),
			-1
		];
		mD = [
			mix(52, nuca[0] + 1.3, u),
			mix(40, nuca[1] - .6, u),
			1
		];
	} else {
		mE = [
			mix(45, W[0] - 2.6 - 4.2 * pux, ca),
			mix(21, W[1] + 1.4 + 1.2 * pux, ca),
			1
		];
		mD = [
			mix(56, W[0] - 1.2 + 4.6 * pux, ca),
			mix(18, W[1] - 2.8 - 1.9 * pux, ca),
			-1
		];
		const ab = 4.5 * Math.sin(cl((t - 1) / .55) * Math.PI) ** .6;
		mE = [
			mE[0] - ab,
			mE[1] + .4 * ab,
			mE[2]
		];
		mD = [
			mD[0] + ab,
			mD[1] - .3 * ab,
			-1
		];
		const p = de(t, 2.72, 2.95);
		mD = [
			mix(mD[0], W[0] - 6.4 - 6 * vai, p),
			mix(mD[1], W[1] + .6 + 1 * vai, p),
			-1
		];
		mE = [
			mix(mE[0], 47, p),
			mix(mE[1], 40, p),
			1
		];
	}
	const aponta = t > 2.8;
	const puxa = .8 * Math.sin(t * 13) * (t > .3 ? 1 : .2);
	const desata = {
		rosto: 0,
		maoE: [],
		maoD: [],
		cotE: [28.6 + .4 * puxa, 5.2 - puxa],
		pegaE: [39.8, 3.6],
		cotD: [59.4 + .4 * puxa, 4.2 + puxa],
		pegaD: [48.6, 2.8]
	};
	const ele = figura(KX, Y, H, {
		le: [14, -82],
		ld: [40, -4],
		be: [30, 60],
		bd: [40, 70],
		inc: mix(3, 13, de(t, .9, 1.4)) - 3 * vai,
		cab: 4 + baixa
	}, {
		...solta ? SEM_FAIXA : HOMEM,
		rosto: 1,
		vento: .5 * sopro$2(t, 40),
		pegaE: mE,
		pegaD: mD,
		...aponta ? { dedoD: true } : {},
		...solta ? {} : desata
	});
	const cabF = -7 + 9 * de(t, 3, 3.4);
	const ela = figura(FX, Y, FH, {
		...EM_PE,
		le: [-6, -3],
		ld: [7, 3],
		bd: [10, 4],
		inc: -3 - 3 * vai,
		cab: cabF
	}, {
		...FILHA,
		rosto: -1,
		vento: sopro$2(t, 78),
		pegaE: [
			W[0] - 1.4,
			W[1] + .3,
			1
		]
	});
	const fa = [];
	const pano = (p, w) => [{
		p,
		c: true,
		e: w + 1,
		apaga: true
	}, {
		p,
		c: true,
		e: w,
		t: 3
	}];
	const dentes = (a, b) => ({
		p: Array.from({ length: 7 }, (_, k) => [mix(a[0], b[0], k / 6), mix(a[1], b[1], k / 6) + (k % 2 ? .35 : -.35)]),
		apaga: true,
		fino: true
	});
	if (solta && t < 1.55) {
		const m = [(mE[0] + mD[0]) / 2, (mE[1] + mD[1]) / 2 + 3.4 * (1 - .3 * ca)];
		fa.push(...pano([
			[mE[0] - 2.4, mE[1] + 3 + .4 * Math.sin(t * 9)],
			[mE[0], mE[1]],
			m,
			[mD[0], mD[1]],
			[mD[0] + 3, mD[1] + 2.6 + .5 * Math.sin(t * 9)]
		], 1.35), dentes([mE[0], mE[1] + 1.6], m));
	} else if (t >= 1.55) {
		const A = [W[0] + 1.9, W[1] - 1.7];
		const B = [W[0] + 2.5, W[1] + 1.7];
		fa.push(...pano([
			A,
			[W[0] + 1.6, W[1]],
			B
		], 2.1));
		fa.push({
			p: [
				[A[0] - .3, A[1] + .6],
				[A[0] + .8, A[1] + 1.3],
				[A[0] - .4, A[1] + 2],
				[A[0] + .8, A[1] + 2.7]
			],
			apaga: true,
			fino: true
		});
		if (pux > .05) fa.push(...pano([[W[0] + 1.4, W[1] - 1.2], [mE[0], mE[1]]], .95), ...pano([[W[0] + 1.6, W[1] - 1.2], [mD[0], mD[1]]], .95));
		else for (const n of [0, 1]) {
			const b = Math.sin(t * 5 + n * 1.8);
			fa.push(...pano([
				[W[0] + 1.8, W[1] + 1.4],
				[W[0] + 1.5 + n * 2 + .3 * b, W[1] + 4.2],
				[W[0] + 1.4 + n * 3.2 + .9 * b, W[1] + 7.2 - n]
			], 1.05));
		}
		for (let n = 0; n < (t > 2.6 ? 2 : t > 1.75 ? 1 : 0); n++) fa.push({
			f: roda(W[0] + 1.5 + n * 1, W[1] - 1.5 + n * .3, 1.15, 10),
			k: 0
		}, {
			f: roda(W[0] + 1.5 + n * 1, W[1] - 1.5 + n * .3, .8, 10),
			k: 1,
			t: 3
		});
	}
	const sm = [{
		f: roda(50, 59.6, 17, 18, 2),
		k: 0
	}, {
		f: roda(81.5, 59.6, 9, 16, 1.4),
		k: 0
	}];
	g.push({
		i: sm,
		ferve: 0
	}, {
		i: ele,
		ferve: 2
	}, {
		i: ela,
		ferve: 2
	}, {
		i: fa,
		ferve: 3
	});
	if (t > 2.85 && vai < .45) g.push({
		i: [
			0,
			1,
			2
		].map((k) => ({
			p: [[W[0] - 3.9 + k * .85 + 2 * vai, W[1] - .5], [W[0] - 4.1 + k * .85 + 2 * vai, W[1] + 1.6]],
			e: .85,
			t: 3
		})),
		ferve: 3
	});
	g.push({ i: passaros(t, 30, 2, 0, 1, 1) });
	return {
		g,
		dia: .6
	};
};
// src/ui/conto/noitefeita2.ts
const TAU$7 = Math.PI * 2;
const G$3 = Math.PI / 180;
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const linha = (t, ks) => {
	for (let k = 1; k < ks.length; k++) if (t < ks[k][0]) return mix(ks[k - 1][1], ks[k][1], suave((t - ks[k - 1][0]) / (ks[k][0] - ks[k - 1][0])));
	return ks[ks.length - 1][1];
};
const FR = [
	-Math.cos(DADO.a * G$3),
	0,
	-Math.sin(DADO.a * G$3)
];
const LD = [
	Math.sin(DADO.a * G$3),
	0,
	-Math.cos(DADO.a * G$3)
];
const casaTomba = (R, psi, anda = 0, o = {}) => {
	const S = DADO.s;
	const c = Math.cos(psi * G$3);
	const s = Math.sin(psi * G$3);
	const l = o.luz ?? 1;
	const at = (f, r, y) => {
		const a = (r - 1) * S;
		const b = y * S;
		const rr = S / 2 + anda + a * c + b * s;
		const yy = DADO.y - a * s + b * c;
		const ff = (f - .5) * S;
		return [
			MEIO$1[0] + FR[0] * ff + LD[0] * rr,
			yy,
			MEIO$1[1] + FR[2] * ff + LD[2] * rr
		];
	};
	const dir = (r, y) => {
		const a = r * c + y * s;
		const b = -r * s + y * c;
		return [
			LD[0] * a,
			b,
			LD[2] * a
		];
	};
	const out = [];
	const D = .25;
	const FACES = [
		{
			n: FR,
			m: at(1, .5, .5),
			p: (u, v) => at(1, u, v),
			pips: [[.27, .73], [.73, .27]],
			k: .46
		},
		{
			n: dir(1, 0),
			m: at(.5, 1, .5),
			p: (u, v) => at(1 - u, 1, v),
			pips: [
				[.24, .76],
				[.5, .5],
				[.76, .24]
			],
			k: .1
		},
		{
			n: dir(0, 1),
			m: at(.5, .5, 1),
			p: (u, v) => at(1 - v, u, 1),
			pips: [[.5, .5]],
			k: .7,
			r: .14
		},
		{
			n: dir(-1, 0),
			m: at(.5, 0, .5),
			p: (u, v) => at(u, 0, v),
			pips: [
				[D, D],
				[D, .75],
				[.75, D],
				[.75, .75]
			],
			k: .6
		}
	];
	for (const f of FACES) {
		if (dot([
			R.c.p[0] - f.m[0],
			R.c.p[1] - f.m[1],
			R.c.p[2] - f.m[2]
		], f.n) <= 0) continue;
		const q = [
			f.p(0, 0),
			f.p(0, 1),
			f.p(1, 1),
			f.p(1, 0)
		];
		const up = f.n[1];
		const k = f === FACES[0] ? .46 : mix(.1, .72, cl(up));
		out.push(...R.f(q, 0), ...R.f(q, k * l, k > .3 ? 0 : 5));
		const claro = k * l > .3;
		for (let n = 1; n < 12; n++) out.push(...R.r([f.p(0, n / 12), f.p(1, n / 12)], {
			fino: true,
			t: 4,
			...claro ? { apaga: true } : {}
		}));
		for (let n = 0; n < 12; n++) for (let m = 0; m < 7; m++) {
			const u = (m + n % 2 * .5 + .12) / 7.2;
			if (u < .98) out.push(...R.r([f.p(u, n / 12), f.p(u, (n + 1) / 12)], {
				fino: true,
				t: 4,
				...claro ? { apaga: true } : {}
			}));
		}
		if (k < .3) for (let u0 = -.4; u0 < 1; u0 += .055) {
			const va = Math.max(0, -u0 / .4);
			const vb = Math.min(1, (1 - u0) / .4);
			if (vb > va) out.push(...R.r([f.p(u0 + .4 * va, va), f.p(u0 + .4 * vb, vb)], {
				fino: true,
				t: 5
			}));
		}
		for (const [u, v] of f.pips) {
			const r = f.r ?? .085;
			const a = Array.from({ length: 25 }, (_, m) => f.p(u + Math.cos(m / 24 * TAU$7) * r, v + Math.sin(m / 24 * TAU$7) * r));
			out.push(...R.f(a, 0), ...R.r(a, { e: .55 }));
		}
		out.push(...R.r([...q, q[0]], {
			e: .85,
			t: l < .5 ? 1 : void 0
		}));
	}
	return out;
};
const LADO9 = -19;
const noAnel = (r, y, g) => {
	const a = (g + LADO9) * G$3;
	return [
		MEIO$1[0] + Math.sin(a) * r,
		y,
		MEIO$1[1] - Math.cos(a) * r
	];
};
const anel = (r, y, a = -180, b = 180, n = 72) => Array.from({ length: n + 1 }, (_, k) => noAnel(r, y, mix(a, b, k / n)));
const FUNDO = 29;
const covaPerto = (R, luz) => {
	const o = [];
	anel(98, 6);
	const be = anel(43, ALTO);
	const de2 = anel(38, ALTO);
	const me = anel(33, 3.4);
	const fu = anel(FUNDO, 1.1);
	o.push(...R.f(be, 0), ...R.f(be, .62 * luz, 1), ...R.f(de2, 0), ...R.f(de2, .1, 5), ...R.f(me, .12, 5), ...R.f(fu, 0), ...R.f(fu, .28 * luz, 0));
	for (let k = 0; k < 72; k++) {
		const g = -180 + k * 5;
		o.push(...R.r([
			noAnel(38, ALTO, g),
			noAnel(33, 3.4, g + .6),
			noAnel(FUNDO, 1.1, g)
		], {
			fino: true,
			t: k % 2 ? 4 : 5,
			c: true
		}));
	}
	o.push(...R.r(me, {
		fino: true,
		t: 5,
		c: true
	}), ...R.r(fu, {
		e: .35,
		t: 1,
		c: true
	}));
	const q = rnd(77);
	for (let k = 0; k < 26; k++) {
		const r = 5 + q() * 22;
		const g = -180 + q() * 360;
		const w = 10 + q() * 34;
		o.push(...R.r(anel(r, 1.1, g, g + w, 6), {
			fino: true,
			t: k % 3 ? 5 : 1,
			c: true
		}));
	}
	const z = [];
	for (let k = 0; k <= 288; k++) z.push(noAnel(38 + (k % 2 ? 1.3 : 3.7), ALTO, -180 + k * 1.25));
	o.push(...R.r(z, {
		apaga: true,
		e: .5
	}), ...R.r(de2, {
		e: .6,
		c: true
	}), ...R.r(be, {
		e: .5,
		c: true
	}));
	return o;
};
const emVolta$1 = (R) => {
	const o = [];
	const h0 = R.L.ponto([
		MEIO$1[0] + Math.sin(161 * G$3) * 900,
		0,
		MEIO$1[1] - Math.cos(161 * G$3) * 900
	]);
	const y = h0 ? h0.y : 25;
	const serra = [
		[-6, y - 2],
		[8, y - 5],
		[22, y - 3],
		[36, y - 6.4],
		[52, y - 4],
		[70, y - 6],
		[88, y - 2.6],
		[104, y - 5.6],
		[126, y - 3],
		[126, y + 2],
		[-6, y + 2]
	];
	o.push({
		f: serra,
		k: 0
	}, {
		f: serra,
		k: .1,
		t: 4
	}, {
		p: serra.slice(0, 9),
		c: true,
		t: 4
	});
	o.push({
		f: [
			[-6, y],
			[126, y],
			[126, 64],
			[-6, 64]
		],
		k: 0
	}, {
		f: [
			[-6, y],
			[126, y],
			[126, 64],
			[-6, 64]
		],
		k: .14,
		t: 5
	}, {
		p: [[-6, y], [126, y]],
		fino: true,
		t: 5
	});
	const q = rnd(29);
	for (let k = 0; k < 60; k++) {
		const p = R.L.ponto(noAnel(45 + q() * 60, ALTO, q() * 360));
		if (p) o.push({
			p: [
				[p.x - .6, p.y - .9],
				[p.x, p.y],
				[p.x + .5, p.y - 1.2]
			],
			c: true,
			fino: true,
			t: 5
		});
	}
	for (const r of [
		50,
		59,
		70,
		84
	]) o.push(...R.r(anel(r, ALTO), {
		fino: true,
		t: 5,
		c: true
	}));
	for (let k = 0; k < 60; k++) {
		const g = k * 6;
		const n = k % 2;
		o.push(...R.r([noAnel(38 + (n ? 5 : 12), ALTO, g), noAnel(38 + (n ? 12 : 21), ALTO, g)], {
			fino: true,
			t: 5
		}), ...R.r([noAnel(38 + (n ? 21 : 32), ALTO, g + 1.5), noAnel(38 + (n ? 32 : 46), ALTO, g + 1.5)], {
			fino: true,
			t: 5
		}));
	}
	return o;
};
const SAI9 = 2.05;
const QUINA9 = 3;
const CAI9 = 4;
const CAM9$1 = {
	p: [
		0,
		0,
		0
	],
	yaw: 0,
	pitch: -13,
	f: 47
};
const daBeira = (D, alto, lado, pitch, f) => {
	const a = LADO9 * G$3;
	const p = [
		MEIO$1[0] + Math.sin(a) * D + Math.cos(a) * lado,
		alto,
		MEIO$1[1] - Math.cos(a) * D + Math.sin(a) * lado
	];
	return {
		...CAM9$1,
		p,
		yaw: -a / G$3,
		pitch,
		f
	};
};
const LISTA9 = [
	[0, VIZINHO],
	[1, POVO$1[2]],
	[2, POVO$1[1]],
	[3, POVO$1[0]],
	[4, POVO$1[3]],
	[5, {
		...POVO$1[2],
		listras: 1,
		cabelo: "coque"
	}],
	[6, POVO$1[1]],
	[7, POVO$1[0]],
	[8, POVO$1[3]]
];
const aTrava = (t) => {
	const R = new Risco(daBeira(94, 27, -2, -10, 49));
	R.dia = true;
	const vai = (s) => linha(s, [
		[.1, 0],
		[.75, 1],
		[1.2, .12],
		[1.35, .1],
		[SAI9, 1.25],
		[2.4, 1.5],
		[3, .35],
		[9, .3]
	]);
	const F = vai(t);
	const forca = Math.max(de(t, .05, .3) * (1 - de(t, .8, 1)), de(t, 1.2, 1.45) * (1 - de(t, 2.0999999999999996, 2.3499999999999996)));
	const s1 = t - SAI9 - .12;
	let psi = t < .75 ? .5 * de(t, .5, .75) : .5;
	if (s1 > 0) psi = t < QUINA9 ? .5 + 47 * suave((t - SAI9 - .12) / .8300000000000002) ** 1.25 : t < CAI9 ? 45 + 2.4 * Math.cos((t - QUINA9) * 5.6) * Math.exp(-(t - QUINA9) * 1.5) : 45 + 45 * cl((t - CAI9) / .62) ** 2.2;
	const anda = -15 * cl(psi / 45) - 13 * cl((psi - 45) / 45);
	const bate = t - CAI9 - .6;
	const o = [];
	const casa = casaTomba(R, psi, anda);
	const sm = [];
	const base = (f, r) => [
		MEIO$1[0] + FR[0] * f + LD[0] * r,
		1.15,
		MEIO$1[1] + FR[2] * f + LD[2] * r
	];
	const sf = [
		base(20, 18 + anda),
		base(20, 27 + anda * .4),
		base(-20, 27 + anda * .4),
		base(-20, 18 + anda)
	];
	sm.push(...R.f(sf, 0));
	const tr = linha(t, [
		[.3, 0],
		[.75, 1.6],
		[1.4, 1.6],
		[SAI9, 5],
		[2.5, 17],
		[9, 17.5]
	]);
	const TX = 6;
	const tv = (a, b, y) => {
		const r = 17 + tr;
		return [
			MEIO$1[0] + FR[0] * (TX + a) + LD[0] * (r + b),
			1.1 + y,
			MEIO$1[1] + FR[2] * (TX + a) + LD[2] * (r + b)
		];
	};
	const bl = [];
	{
		const h = 5.6;
		const w = 3.6;
		const f1 = [
			tv(w, 0, 0),
			tv(w, 0, h),
			tv(w, 7, h * .72),
			tv(w, 7, 0)
		];
		const f2 = [
			tv(w, 7, 0),
			tv(w, 7, h * .72),
			tv(-3.6, 7, h * .72),
			tv(-3.6, 7, 0)
		];
		const f3 = [
			tv(w, 0, h),
			tv(-3.6, 0, h),
			tv(-3.6, 7, h * .72),
			tv(w, 7, h * .72)
		];
		for (const [f, k] of [
			[f1, .8],
			[f2, .4],
			[f3, 1]
		]) bl.push(...R.f(f, 0), ...R.f(f, k, 1), ...R.r([...f, f[0]], { e: .6 }));
	}
	const no = tv(3.7, 5, 2.6);
	const PO = noAnel(40.5, ALTO, 15);
	const ini = [
		PO[0],
		9.6,
		PO[2]
	];
	const eixo = (u) => {
		const a = noAnel(44, ALTO, 7);
		const b = noAnel(74, ALTO, -11.6);
		return [
			mix(a[0], b[0], u),
			ALTO,
			mix(a[2], b[2], u)
		];
	};
	const lugar = (n) => (50 - 1 / mix(1 / 50, 1 / 21, n / 8)) / 29;
	const pc = (p) => {
		const q = R.L.ponto(p);
		return q ? [
			q.x,
			q.y,
			q.k
		] : [
			60,
			40,
			1
		];
	};
	const gente = [];
	const cordaP = [];
	const cai9 = de(t, 2.0999999999999996, 2.4499999999999997);
	const N = LISTA9.length;
	const alturaCorda = (n) => 2.05 - .5 * cai9 + .12 * Math.sin(n * 2.1);
	const pts = [];
	for (let n = 0; n < N; n++) {
		const e = eixo(lugar(n));
		const dirx = eixo(1);
		const di0 = eixo(0);
		const L = Math.hypot(dirx[0] - di0[0], dirx[2] - di0[2]);
		const d = F * 2.3 / L;
		const q = [
			e[0] + (dirx[0] - di0[0]) * d,
			ALTO,
			e[2] + (dirx[2] - di0[2]) * d
		];
		const p = pc(q);
		const m = pc([
			q[0],
			ALTO + alturaCorda(n),
			q[2]
		]);
		pts.push({
			p,
			h: 3.8 * p[2]
		});
		cordaP.push(m);
	}
	const olha = t > 2.5;
	LISTA9.forEach(([, r], n) => {
		const { p, h } = pts[n];
		const tomba = 15 * (.25 + .75 * cl(F)) * (1 - .7 * cai9) + 26 * Math.sin(cl((t - SAI9 - .05) / .75) * Math.PI) * (n % 3 === 1 ? 1.25 : .7);
		const passo = Math.sin(F * 3.1);
		const po = {
			le: [-16 - 12 * passo * forca - tomba * .35, -30 + 22 * passo],
			ld: [34 + 6 * passo, 14 + 8 * passo],
			be: [50, 80],
			bd: [55, 85],
			inc: -tomba,
			cab: 6 + (olha ? -10 : 0)
		};
		const [ax, ay] = cordaP[n];
		const g = .12 * h;
		const nx = cordaP[Math.max(0, n - 1)];
		const uy = n ? (nx[1] - ay) / Math.max(1, nx[0] - ax) : .3;
		const quieto = t > 2.9499999999999997;
		const de9 = mistura(po, {
			...EM_PE,
			be: [n % 2 ? -14 : 40, n % 2 ? -8 : 60],
			bd: [16, 10],
			inc: -4,
			cab: -9
		}, de(t, 2.8, 3.4));
		const sust = t > 4.4 ? de(t, 4.4 + n * .02, 4.7 + n * .02) : 0;
		gente.unshift(...figura(p[0], p[1], h, sust ? mistura(de9, {
			le: [-14, 40],
			ld: [30, -20],
			be: [100, 160],
			bd: [110, 165],
			inc: -10,
			cab: -4
		}, sust) : de9, {
			...r,
			rosto: 1,
			vento: -.5 * sust - .25 * F + sopro$2(t, ax),
			...quieto ? {} : {
				pegaE: [
					ax + g * .3,
					ay - uy * g * .3,
					1
				],
				pegaD: [
					ax + g * 1.9,
					ay + uy * g * 1.9,
					1
				]
			}
		}));
	});
	const [ix, iy] = pc(ini);
	const [nx0, ny0] = pc(no);
	const frouxa = cai9 * 3;
	const c1 = Array.from({ length: 9 }, (_, k) => {
		const u = k / 8;
		return [mix(nx0, ix, u), mix(ny0, iy, u) + Math.sin(u * Math.PI) * ((1 - forca) * 1.6 + frouxa) + (forca > .5 ? .12 * Math.sin(t * 52 + k) : 0)];
	});
	const ult = cordaP[N - 1];
	const c2 = [
		[ix, iy],
		...cordaP,
		[ult[0] - 7, ult[1] + 5],
		[ult[0] - 20, ult[1] + 18]
	];
	if (cai9 > 0) for (let k = 1; k < c2.length; k++) c2[k][1] += cai9 * (.8 + k % 2 * .8);
	const fio = (p, a, b, solta = false) => {
		const r = [];
		for (let k = 1; k < p.length; k++) for (let n = k > 1 ? 1 : 0; n <= 5; n++) {
			const u = n / 5;
			r.push([
				mix(p[k - 1][0], p[k][0], u),
				mix(p[k - 1][1], p[k][1], u),
				mix(a, b, (k - 1 + u) / (p.length - 1))
			]);
		}
		return corda$2(r, solta, .1);
	};
	const mk = [];
	{
		const q = pc(PO);
		const w = .55 * q[2];
		const h = 3 * q[2];
		const f = [
			[q[0] - w, q[1]],
			[q[0] - w * .8, q[1] - h],
			[q[0] + w * .8, q[1] - h],
			[q[0] + w, q[1]]
		];
		mk.push({
			f,
			k: 0
		}, {
			f,
			k: .75,
			t: 1
		}, {
			p: [...f, f[0]],
			e: .45
		});
	}
	const po = [];
	const [bx, by, bk] = pc(base(16, 14 + anda * .5));
	po.push(...poeira(nx0, ny0 + 1, 5, t - SAI9 + .1, {
		n: 12,
		r: 2,
		vida: 1.1,
		sobe: 5
	}), ...poeira(bx, by, .24 * bk * 20, t - SAI9 - .35, {
		n: 12,
		r: 2,
		vida: 1.3,
		sobe: 4,
		sd: 2
	}));
	const en = [];
	if (bate > -.12) {
		const v = 1 - (1 - cl((bate + .12) / .6)) ** 2.4;
		const q = rnd(5);
		const bs = [];
		for (let k = 0; k < 40; k++) {
			const a = q() * TAU$7;
			const d = Math.sqrt(q()) * mix(16, 36, v);
			const p = R.L.ponto([
				MEIO$1[0] + Math.sin(a) * d,
				2 + (2 + 56 * (1 - (d / 42) ** 2) * q()) * v,
				MEIO$1[1] - Math.cos(a) * d
			]);
			const w = .6 + .6 * q();
			if (p) bs.push([
				p.x + .4 * Math.sin(t * 2 + k),
				p.y,
				(2 + 13 * v) * p.k * w
			]);
		}
		const p0 = pc([
			MEIO$1[0],
			2,
			MEIO$1[1]
		]);
		en.push(...massa(bs, cl(v * 2.2), t, {
			chao: p0[1] + 2.5,
			e: .5
		}));
	}
	const lado = [];
	{
		const a = noAnel(59, ALTO, 11);
		const b = noAnel(55, ALTO, 38);
		const w = .085;
		const P = (u, v) => [
			mix(a[0], b[0], u) + v * (b[2] - a[2]) * w,
			7.7,
			mix(a[2], b[2], u) - v * (b[0] - a[0]) * w
		];
		for (const v of [-.5, .5]) lado.push(...R.r([P(0, v), P(1, v)], {
			e: 1.2,
			apaga: true
		}), ...R.r([P(0, v), P(1, v)], { e: .6 }));
		for (let k = 0; k < 13; k++) lado.push(...R.r([P((k + .5) / 13, -.5), P((k + .5) / 13, .5)], { e: .35 }));
	}
	{
		const p = [101, 56.8];
		const h = 22;
		const su = de(t, 4.5, 4.75);
		lado.push(...comFaixaNoPulso(p[0], p[1], h, {
			...EM_PE,
			be: [mix(-10, -60, su), mix(20, -150, su)],
			bd: [14, 8],
			inc: -5 * su,
			cab: -5
		}, {
			...FILHA,
			cabeca: 1.32,
			rosto: 2,
			vento: sopro$2(t, 80) * .6 + .5 * su
		}, t));
	}
	const treme = bate > 0 && bate < .5 ? .9 * Math.exp(-bate * 7) * Math.sin(bate * 60) : t > SAI9 && t < QUINA9 ? .1 * Math.sin(t * 47) : 0;
	const g = [
		{
			i: [
				...sol(15, 12, 5.2, t),
				...nuvens(t * 1.6 + 8),
				...passaros(t, t > 4.5 ? 20 + 26 * (t - CAI9 - .5) : 84, 8, 7, 1.3, 3)
			],
			ferve: 3,
			t: 0
		},
		{
			i: emVolta$1(R),
			ferve: 0
		},
		{
			i: covaPerto(R, 1),
			ferve: 0
		},
		{
			i: sm,
			ferve: 0
		},
		{
			i: bate > .42 ? [] : casa,
			ferve: s1 > 0 ? 2 : 0
		},
		{
			i: [...fio(c1, .32, .34), ...bl],
			ferve: 3
		},
		{ i: po },
		{
			i: en,
			ferve: 2
		},
		{
			i: [...lado, ...mk],
			ferve: 0
		},
		{
			i: fio(c2, .3, .75),
			ferve: 3
		},
		{
			i: gente,
			ferve: 2
		},
		{ i: o }
	];
	if (treme) for (const x of g) x.dy = treme;
	return {
		g,
		dia: .5
	};
};
const T10$1 = [
	[0, 0],
	[.8, 1.2],
	[1.5, 2.15],
	[2.2, 2.92],
	[2.9, 3.25],
	[3.1, 3.72],
	[3.6, 4.72],
	[4.3, 5.05],
	[9, 9.75]
];
const oQuadroGira = (T) => {
	let t = 0;
	for (let k = 1; k < T10$1.length; k++) if (T <= T10$1[k][0]) {
		t = mix(T10$1[k - 1][1], T10$1[k][1], (T - T10$1[k - 1][0]) / (T10$1[k][0] - T10$1[k - 1][0]));
		break;
	}
	const H = 21.5;
	const CX = 60;
	const CY = 26.5;
	const TH = [
		[.55, 0],
		[1.5, 44],
		[1.8, 46],
		[2.15, 90],
		[2.35, 88],
		[2.8, 134],
		[2.95, 137],
		[3.25, 180],
		[3.65, 180],
		[4.15, 92],
		[4.3, 90],
		[4.72, 45],
		[5.05, 0],
		[9, 0]
	];
	const th = (s) => {
		for (let k = 1; k < TH.length; k++) if (s < TH[k][0]) {
			const u = (s - TH[k - 1][0]) / (TH[k][0] - TH[k - 1][0]);
			const d = Math.abs(TH[k][1] - TH[k - 1][1]);
			return mix(TH[k - 1][1], TH[k][1], d < 5 ? u : k === 3 || k === 7 || k === 12 ? u * u : suave(u));
		}
		return 0;
	};
	const a = th(t) + .6 * Math.sin(t * 31) * (t > .3 ? 1 : 0);
	const vel = (th(t + .04) - th(t - .04)) / .08;
	const c = Math.cos(a * G$3);
	const s = Math.sin(a * G$3);
	const P = (x, y, z) => [CX + (x * c - y * s) * H / z, CY + (x * s + y * c) * H / z];
	const luz = Math.max(0, c);
	const Z0 = .22;
	const Z1 = 1.85;
	const sala = [];
	const L = .45 + .55 * luz;
	const parede = (at, k, n0) => {
		const f = [
			at(-1, Z0),
			at(1, Z0),
			at(1, Z1),
			at(-1, Z1)
		];
		sala.push({
			f,
			k: 0
		}, {
			f,
			k: k * L,
			t: 5
		});
		const zs = [
			Z1,
			1.52,
			1.26,
			1.04,
			.85,
			.69,
			.55,
			.43,
			.33
		];
		zs.forEach((z, n) => {
			sala.push({
				p: [at(-1, z), at(1, z)],
				fino: true,
				t: 5
			});
			const z2 = zs[n + 1];
			if (z2) for (let m = 0; m < 5; m++) {
				const u = -1 + (m + (n + n0) % 2 * .5 + .3) * 2 / 5;
				if (u < .99) sala.push({
					p: [at(u, z), at(u, z2)],
					fino: true,
					t: 5
				});
			}
		});
	};
	const cla = (g) => .1 + .2 * Math.max(0, Math.cos((a - g) * G$3));
	parede((u, z) => P(u, 1, z), cla(0), 0);
	parede((u, z) => P(1, u, z), cla(90), 1);
	parede((u, z) => P(u, -1, z), cla(180), 0);
	parede((u, z) => P(-1, u, z), cla(270), 1);
	const bk = [
		P(-1, -1, Z1),
		P(1, -1, Z1),
		P(1, 1, Z1),
		P(-1, 1, Z1)
	];
	sala.push({
		f: bk,
		k: 0
	}, {
		f: bk,
		k: .13 * L,
		t: 5
	});
	for (let r = 0; r < 8; r++) {
		const y = -1 + r / 4;
		if (r) sala.push({
			p: [P(-1, y, Z1), P(1, y, Z1)],
			fino: true,
			t: 5
		});
		for (let m = 0; m < 6; m++) {
			const x = -1 + (m + r % 2 * .5 + .2) * 2 / 6;
			if (x < .98) sala.push({
				p: [P(x, y, Z1), P(x, y + .25, Z1)],
				fino: true,
				t: 5
			});
		}
	}
	for (const [x, y] of [
		[-1, -1],
		[1, -1],
		[1, 1],
		[-1, 1]
	]) sala.push({
		p: [P(x, y, Z1), P(x, y, Z0)],
		e: .55,
		t: 1
	});
	sala.push({
		p: [...bk, bk[0]],
		e: .5,
		t: 1
	});
	for (let k = 0; k < 10; k++) {
		const u = k / 9;
		const x = mix(-.86, -.1, u);
		const y = mix(.94, -.72, u);
		const w = .12;
		const f = [
			P(x - w, y, Z1),
			P(x + w, y, Z1),
			P(x + w, y + .075, 1.72),
			P(x - w, y + .075, 1.72)
		];
		sala.push({
			f,
			k: 0
		}, {
			f,
			k: .35 + .4 * luz,
			t: 1
		}, {
			p: [...f, f[0]],
			fino: true,
			t: 1
		});
	}
	const bo = [];
	const BZ = 1.06;
	const BR = .4;
	const em = (r, g, y = -1) => P(Math.cos(g) * BR * r, y, BZ + Math.sin(g) * .3 * r);
	const rd = (r, y = -1) => Array.from({ length: 31 }, (_, k) => em(r, k / 30 * TAU$7, y));
	bo.push({
		f: rd(1.17),
		k: 0
	}, {
		f: rd(1.17),
		k: .75,
		t: 1
	}, {
		p: rd(1.17),
		fino: true,
		t: 1
	}, {
		f: rd(1),
		k: 0
	});
	for (let k = 0; k < 16; k++) bo.push({
		p: [em(1, k / 16 * TAU$7), em(1.17, k / 16 * TAU$7)],
		apaga: true,
		fino: true
	});
	const q = rnd(31);
	if (cl((-c + .1) / .35) < .5) for (let k = 0; k < 17; k++) {
		const [x, y] = em(.9 * Math.sqrt(q()), q() * TAU$7 + a * .006);
		const b = .5 + .5 * Math.sin(t * 4 + k * 2);
		if (k % 5 === 0) bo.push({
			p: [[x - 1, y], [x + 1, y]],
			fino: true,
			reto: true
		}, {
			p: [[x, y - 1.2], [x, y + 1.2]],
			fino: true,
			reto: true
		}, {
			dot: [
				x,
				y,
				.34
			],
			t: 3
		});
		else bo.push({
			dot: [
				x,
				y,
				.2 + .14 * b
			],
			t: 2
		});
	}
	else {
		bo.push({
			f: rd(.98),
			k: .16,
			t: 5
		});
		for (const [r, n] of [[.5, 7], [.82, 12]]) for (let k = 0; k < n; k++) {
			const [x, y] = em(r, k / n * TAU$7 + r * 3);
			const f = .5 + .5 * Math.sin(t * 9 + k * 2.3 + r * 9);
			const h = r > .7 ? 1.25 : .95;
			bo.push({
				p: [[x - .9 * h, y + .9 * h], [x - .85 * h, y - .5 * h]],
				e: .5 * h,
				t: 1
			}, {
				dot: [
					x - .85 * h,
					y - 1.15 * h,
					.33 * h
				],
				t: 2
			}, {
				dot: [
					x + .35 * h,
					y - .1 * h,
					.24 + .12 * f
				],
				t: 6
			});
		}
	}
	bo.push({
		p: rd(1),
		e: .75
	});
	const lz = [];
	if (luz > .08) {
		const RR = 1.32;
		const no = Array.from({ length: 31 }, (_, k) => P(Math.cos(k / 30 * TAU$7) * BR * RR, 1, BZ + Math.sin(k / 30 * TAU$7) * .3 * RR));
		lz.push({
			f: no,
			k: .8 * luz,
			t: 1
		}, {
			p: no,
			e: .5
		});
		const A = [
			P(-.4, -1, BZ),
			P(BR, -1, BZ),
			P(BR * RR, 1, BZ),
			P(-.4 * RR, 1, BZ)
		];
		lz.push({
			f: A,
			k: .2 * luz,
			t: 1,
			v: true
		}, {
			p: [A[0], A[3]],
			fino: true,
			t: 1
		}, {
			p: [A[1], A[2]],
			fino: true,
			t: 1
		});
	}
	const S = [
		[0, 0],
		[.95, 0],
		[1.5, .72],
		[1.85, .76],
		[2.1, 1.24],
		[2.38, 1.27],
		[2.85, 2.7],
		[3, 2.74],
		[3.2, 3.3],
		[3.65, 3.3],
		[3.95, 2.72],
		[4.15, 2.7],
		[4.68, 1.3],
		[4.85, 1.24],
		[5, .78],
		[9, .76]
	];
	const sp = linha(t, S);
	const cam = (u) => {
		const w = .93;
		const f = (v) => v <= 1 ? [Math.min(v, 1), w] : v <= 3 ? [w, w * (2 - v)] : [4 - v, -.93];
		for (const n of [1, 3]) if (Math.abs(u - n) < .27) {
			const A = f(n - .27);
			const B = f(n + .27);
			const k = (u - n + .27) / .54;
			const m = (1 - k) * (1 - k);
			return [m * A[0] + k * k * B[0] + 2 * k * (1 - k) * f(n)[0] * .93, m * A[1] + k * k * B[1] + 2 * k * (1 - k) * f(n)[1] * .93];
		}
		return f(u);
	};
	const [ux, uy] = cam(sp);
	const [ex, ey] = P(ux, uy, 1);
	const HH = 21;
	const SENTA = {
		le: [104, 8],
		ld: [116, 22],
		be: [14, 112],
		bd: [22, 118],
		inc: -4,
		cab: -14
	};
	const AGARRA = {
		le: [92, 60],
		ld: [106, 76],
		be: [-52, -34],
		bd: [-70, -52],
		inc: -22,
		cab: 10
	};
	const DESLIZA = {
		le: [86, 98],
		ld: [104, 66],
		be: [-96, -132],
		bd: [118, 150],
		inc: -38,
		cab: 20
	};
	const ENCOLHE = {
		le: [126, -12],
		ld: [112, 4],
		be: [-146, -248],
		bd: [146, 244],
		inc: 16,
		cab: 14
	};
	const BEIRADA = {
		le: [-86, -92],
		ld: [-70, -104],
		be: [24, 40],
		bd: [100, 74],
		inc: 52,
		cab: -34
	};
	const DEITA = {
		le: [128, 96],
		ld: [104, 62],
		be: [-104, -84],
		bd: [74, 116],
		inc: -62,
		cab: 26
	};
	const QUATRO = {
		le: [-6, -96],
		ld: [16, -84],
		be: [14, -4],
		bd: [30, 10],
		inc: 68,
		cab: 26
	};
	const KP = [
		[
			0,
			SENTA,
			0
		],
		[
			.6,
			SENTA,
			0
		],
		[
			.95,
			AGARRA,
			14
		],
		[
			1.12,
			DESLIZA,
			38
		],
		[
			1.45,
			DESLIZA,
			40
		],
		[
			1.6,
			ENCOLHE,
			6
		],
		[
			1.85,
			ENCOLHE,
			0
		],
		[
			2.02,
			DESLIZA,
			-34
		],
		[
			2.17,
			DEITA,
			0
		],
		[
			2.36,
			DEITA,
			0
		],
		[
			2.46,
			AGARRA,
			0
		],
		[
			2.58,
			DESLIZA,
			34
		],
		[
			2.82,
			DESLIZA,
			38
		],
		[
			2.96,
			ENCOLHE,
			4
		],
		[
			3.1,
			DESLIZA,
			-20
		],
		[
			3.3,
			BEIRADA,
			0
		],
		[
			3.68,
			BEIRADA,
			0
		],
		[
			3.86,
			ENCOLHE,
			-8
		],
		[
			4.05,
			DESLIZA,
			26
		],
		[
			4.2,
			ENCOLHE,
			0
		],
		[
			4.36,
			AGARRA,
			0
		],
		[
			4.6,
			DESLIZA,
			40
		],
		[
			4.92,
			DESLIZA,
			20
		],
		[
			5.07,
			QUATRO,
			0
		],
		[
			5.7,
			QUATRO,
			0
		],
		[
			6.2,
			SENTA,
			0
		],
		[
			9,
			SENTA,
			0
		]
	];
	let po = SENTA;
	let ga = 0;
	for (let k = 1; k < KP.length; k++) if (t < KP[k][0]) {
		const u = suave((t - KP[k - 1][0]) / (KP[k][0] - KP[k - 1][0]));
		po = mistura(KP[k - 1][1], KP[k][1], u);
		ga = mix(KP[k - 1][2], KP[k][2], u);
		break;
	}
	const qy = ey - .075 * HH;
	const olho = 1;
	const el = vira(noQuadril(ex, qy, HH, po, {
		...SEM_FAIXA,
		aberta: true,
		rosto: olho,
		vento: .1 - vel * .002
	}), ga, ex, qy);
	const som = [{
		f: vira([{
			f: roda(ex, ey + .9, 6.4, 14, 1.3),
			k: 0
		}], ga * .9, ex, ey).flatMap((x) => "f" in x ? x.f : []),
		k: .55,
		x: true
	}];
	const pd = [];
	const mexe = cl(Math.abs(vel) / 120 + .15 + Math.max(...[
		2.15,
		3.25,
		5.05
	].map((b) => t > b ? Math.exp(-(t - b) * 3) : 0)));
	for (let k = 0; k < 90; k++) {
		const v = 14 + 26 * hash(k, 3);
		const x = 8 + hash(k, 1) * 104 + 1.5 * Math.sin(t * 2 + k);
		const y = (hash(k, 2) * 80 + t * v) % 80 - 14;
		if (hash(k, 7) < mexe + .12) pd.push(mexe > .4 ? {
			p: [[x, y - v * .05], [x, y]],
			fino: true,
			t: k % 3 ? 1 : 2
		} : {
			dot: [
				x,
				y,
				.18
			],
			t: 1
		});
	}
	const cp = [];
	for (const [k, at0, r] of [
		[
			0,
			.14,
			1.5
		],
		[
			1,
			.22,
			1.1
		],
		[
			2,
			.3,
			1.8
		]
	]) {
		const u = linha(t - at0 * .5, S) + [
			-.42,
			.24,
			-.62
		][k] * (1 - .5 * cl(Math.abs(vel) / 80));
		const [x0, y0] = cam(Math.max(-.7, u));
		const [x, y] = P(u < 0 ? u : x0, y0 * 1.04, .94);
		cp.push(...cacoBarro(x, y - r * .4, r, a * .09 + k * 2 + sp * 3, k + 60));
	}
	for (const b of [
		2.15,
		3.25,
		5.05
	]) pd.push(...poeira(60, 47.5, 30, t - b, {
		n: 18,
		r: 3,
		vida: .7,
		sobe: 9,
		sd: b * 10
	}));
	const gr = [];
	const vv = cl((Math.abs(vel) - 60) / 160);
	if (vv > 0) for (let k = 0; k < 16; k++) {
		const r = 26 + hash(k, 5) * 42;
		const g0 = hash(k, 6) * TAU$7 + a * G$3;
		const w = .25 * vv + .12;
		gr.push({
			p: [
				0,
				1,
				2,
				3,
				4
			].map((m) => [CX + Math.cos(g0 + w * m / 4) * r, CY + Math.sin(g0 + w * m / 4) * r]),
			c: true,
			t: k % 2 ? 1 : 5,
			e: .4
		});
	}
	const im = [
		2.15,
		3.25,
		5.05
	].reduce((n, b) => n + (t > b ? 1.3 * Math.exp(-(t - b) * 9) * Math.sin((t - b) * 62) : 0), 0);
	const g = [
		{
			i: sala,
			ferve: 0
		},
		{
			i: bo,
			ferve: 3
		},
		{
			i: lz,
			ferve: 3
		},
		{ i: gr },
		{
			i: [...som, ...cp],
			ferve: 3
		},
		{
			i: el,
			ferve: 2
		},
		{ i: pd }
	];
	if (Math.abs(im) > .02) for (const x of g) x.dy = im;
	const fim = de(T, 4.95, 5.42);
	return {
		g,
		dia: .12,
		escuro: cl(.3 - .1 * luz + fim)
	};
};
// src/ui/conto/baldes.ts
const TAU$6 = Math.PI * 2;
const G$2 = Math.PI / 180;
const DA_MANTA = {
	saia: .1,
	listras: 1,
	cabelo: "curto",
	manta: true,
	cheio: .4
};
const DA_TRANCA = {
	saia: .25,
	listras: 2,
	cabelo: "tranca",
	cheio: .56
};
const A_CRIANCA = {
	crianca: true,
	saia: .14,
	listras: 1,
	cabelo: "coque",
	coqueAlto: true,
	cheio: .66
};
const espelha = (i, x) => i.map((q) => "dot" in q ? {
	...q,
	dot: [
		2 * x - q.dot[0],
		q.dot[1],
		q.dot[2]
	]
} : "f" in q ? {
	...q,
	f: q.f.map(([a, b]) => [2 * x - a, b])
} : "p" in q ? {
	...q,
	p: q.p.map(([a, b]) => [2 * x - a, b])
} : q);
const noBalde = (x, y, s, ang) => (a, b) => {
	const w = mix(.36, .5, b) * s * a;
	const v = (.5 - b) * s;
	const c = Math.cos(ang * G$2);
	const n = Math.sin(ang * G$2);
	return [x + w * c - v * n, y + w * n + v * c];
};
const baldeM = (x, y, s, ang, o = {}) => {
	const at = noBalde(x, y, s, ang);
	const c = Math.cos(ang * G$2);
	const n = Math.sin(ang * G$2);
	const vira1 = c < -.15;
	const eli = (b, r, a0 = 0, a1 = TAU$6, m = 22) => Array.from({ length: m + 1 }, (_, k) => {
		const g = mix(a0, a1, k / m);
		const e = at(Math.cos(g) * r, b);
		const h = Math.sin(g) * .15 * s * r * (vira1 ? -1 : 1);
		return [e[0] - h * n, e[1] + h * c];
	});
	const t = o.t ?? 0;
	const E = Math.max(.34, .075 * s);
	const i = [];
	const corpo = [
		at(-1, 1),
		...eli(0, 1, Math.PI, 0, 9),
		at(1, 1),
		...eli(1, 1, 0, -Math.PI, 9)
	];
	const fora = chapa(corpo, 0);
	const al = cl(o.alca ?? 0);
	const alca = Array.from({ length: 11 }, (_, k) => {
		const g = k / 10 * Math.PI;
		const p = at(-Math.cos(g) * .98, .94 + Math.sin(g) * .78 * al);
		return al > .3 ? p : [p[0], p[1] + Math.sin(g) * .2 * s];
	});
	if (al > .3) i.push({
		p: alca,
		c: true,
		e: .13 * s,
		apaga: true
	}, {
		p: alca,
		c: true,
		e: .065 * s
	});
	i.push({
		f: fora(.32),
		k: 0
	}, {
		f: fora(0),
		k: .2,
		t: 5
	});
	for (const a of [
		-.78,
		-.46,
		-.12,
		.24,
		.56,
		.84
	]) i.push({
		p: [at(a, .02 - .1 * Math.sqrt(1 - a * a)), at(a, .86)],
		fino: true,
		t: 1
	});
	if (o.remendo) {
		const f = [
			at(-.12, -.13),
			at(.3, -.12),
			at(.3, .86),
			at(-.12, .85)
		];
		i.push({
			f,
			k: 0
		}, {
			f,
			k: 1,
			t: 3
		}, {
			p: [f[0], f[3]],
			apaga: true,
			fino: true
		}, {
			p: [f[1], f[2]],
			apaga: true,
			fino: true
		});
		for (const b of [.14, .64]) i.push({
			f: roda(...at(.09, b), .035 * s, 6),
			k: 0
		});
	}
	for (const b of [.2, .7]) {
		const r = eli(b, 1.01, Math.PI, 0, 12);
		i.push({
			p: r,
			c: true,
			e: .14 * s,
			apaga: true
		}, {
			p: r,
			c: true,
			e: .07 * s,
			t: 1
		});
	}
	i.push({
		p: [...eli(0, 1, Math.PI, 0, 9), at(1, 1)],
		e: E
	}, {
		p: [at(-1, 1), at(-1, 0)],
		e: E
	});
	if (vira1) {
		const f = eli(0, 1);
		i.push({
			f,
			k: 0
		}, {
			f,
			k: .34,
			t: 0
		}, {
			p: f,
			e: E
		});
		for (const a of [
			-.4,
			.1,
			.5
		]) i.push({
			p: [eli(0, 1, Math.acos(a), Math.acos(a), 1)[0], eli(0, 1, -Math.acos(a), -Math.acos(a), 1)[0]],
			fino: true,
			apaga: true
		});
		if (o.remendo) {
			const a = eli(0, 1, Math.acos(-.12), Math.acos(.3), 3);
			const b = eli(0, 1, -Math.acos(.3), -Math.acos(-.12), 3);
			i.push({
				f: [...a, ...b],
				k: 1,
				t: 3
			});
		}
	} else {
		const f = eli(1, 1);
		i.push({
			f,
			k: 0
		});
		if ((o.agua ?? 0) > .05) {
			const g = eli(1 - .12 * (1 - (o.agua ?? 0)), .86);
			const m = .25 * Math.sin(t * 5 + x);
			i.push({
				f: g,
				k: .42,
				t: 1
			}, {
				p: [eli(1, .62, Math.PI * (1.1 + m * .2), Math.PI * 1.7, 5), eli(1, .5, .5 + m, 2 + m, 5)][0],
				c: true,
				fino: true,
				t: 3
			}, {
				p: eli(1, .45, .4 + m, 2 + m, 5),
				c: true,
				fino: true,
				t: 3
			});
		} else for (const a of [
			-.5,
			0,
			.5
		]) i.push({
			p: [eli(1, .9, -Math.acos(a), -Math.acos(a), 1)[0], at(a * .7, .93)],
			fino: true,
			t: 5
		});
		i.push({
			p: f,
			e: E
		});
		if (al <= .3) i.push({
			p: alca,
			c: true,
			e: .1 * s,
			apaga: true
		}, {
			p: alca,
			c: true,
			e: .05 * s
		});
	}
	return i;
};
const dedos = (m, ang, h) => {
	const u = [Math.sin(ang * G$2), Math.cos(ang * G$2)];
	const n = [u[1], -u[0]];
	const f = [
		-1.5,
		-.5,
		.5,
		1.5
	].map((k) => tubo([[
		m[0] + n[0] * k * .0145 * h - u[0] * .018 * h,
		m[1] + n[1] * k * .0145 * h - u[1] * .018 * h,
		.0076 * h
	], [
		m[0] + n[0] * k * .0145 * h + u[0] * .018 * h,
		m[1] + n[1] * k * .0145 * h + u[1] * .018 * h,
		.0066 * h
	]]));
	return [...f.map((q) => ({
		f: q(.18),
		k: 0
	})), ...f.map((q) => ({
		f: q(0),
		k: .92,
		t: 3
	}))];
};
const passaro = (x, y, s, d, voa, b, t) => {
	const cb = 5 * Math.sin(t * 2.3) * (1 - voa);
	const inc = mix(-34, -6, voa) * G$2;
	const at = (p, q) => {
		const c = Math.cos(inc);
		const n = Math.sin(inc);
		return [x + d * (p * c - q * n) * s, y - .5 * s + (p * n + q * c) * s];
	};
	const corpo = [
		[.42, -.2],
		[.2, -.27],
		[-.2, -.17],
		[-.62, -.02],
		[-.98, .06],
		[-.96, .17],
		[-.5, .16],
		[-.05, .25],
		[.32, .17],
		[.47, 0]
	].map(([p, q]) => at(p, q));
	const cab = at(.5, -.2);
	const o = [];
	const f0 = chapa(corpo, 2);
	const asa = (l, k) => {
		const u = l ? b * .85 + .1 : b;
		const A = [
			at(.24, -.16),
			at(.02 + .1 * l, -.16 - .62 * u),
			at(-.22 + .15 * l, -.16 - 1.15 * u),
			at(-.42 + .15 * l, -.14 - .98 * u),
			at(-.46, -.12 - .66 * u),
			at(-.5, -.08 - .36 * u),
			at(-.34, 0)
		];
		const f = chapa(A, 1);
		return [
			{
				f: f(.35),
				k: 0
			},
			{
				f: f(0),
				k,
				t: l ? 1 : 3
			},
			{
				p: [...f(0), f(0)[0]],
				fino: true,
				t: 3
			},
			{
				p: [at(.1, -.2), at(-.3, -.14 - .7 * u)],
				apaga: true,
				fino: true
			}
		];
	};
	if (voa > .25) o.push(...asa(1, .5));
	if (voa < .75) for (const q of [-.02, .1]) o.push({
		p: [at(q, .18), [x + d * (q + .02) * s, y]],
		fino: s < 7,
		e: .06 * s
	});
	o.push({
		f: f0(.4),
		k: 0
	}, {
		f: f0(0),
		k: .95,
		t: 3
	});
	const c2 = [cab[0] + d * Math.sin(cb * G$2) * .1 * s, cab[1]];
	o.push({
		f: roda(c2[0], c2[1], .19 * s, 12),
		k: 1,
		t: 3
	}, {
		f: [
			[c2[0] + d * .14 * s, c2[1] - .08 * s],
			[c2[0] + d * .42 * s, c2[1] + .03 * s],
			[c2[0] + d * .13 * s, c2[1] + .08 * s]
		],
		k: 1,
		t: 1
	}, {
		f: roda(c2[0] + d * .07 * s, c2[1] - .04 * s, Math.max(.14, .04 * s), 6),
		k: 0
	});
	if (voa > .25) o.push(...asa(0, .95));
	else o.push({
		p: [
			at(.2, -.1),
			at(-.2, .08),
			at(-.72, .09)
		],
		c: true,
		apaga: true,
		e: .06 * s
	}, {
		p: [at(-.02, -.08), at(-.3, 0)],
		apaga: true,
		fino: true
	});
	return o;
};
const pinga = (x, y, chao, h, t, t0, n, cada, vx, sd) => {
	const o = [];
	const g = 5.6 * h;
	for (let k = 0; k < n; k++) {
		const s = t - t0 - k * cada - .05 * hash(k, sd);
		if (s < 0) continue;
		const v = vx * h * (.55 + .7 * hash(k, sd + 3));
		const x0 = x + (hash(k, sd + 5) - .5) * .04 * h;
		const q = (u) => [x0 + v * u, y + .5 * g * u * u];
		const cai = Math.sqrt(2 * (chao - y) / g);
		if (s < cai) o.push({
			p: [q(Math.max(0, s - .055)), q(s)],
			e: .014 * h + .18,
			t: 3
		});
		else if (s < cai + .22) {
			const u = (s - cai) / .22;
			const c = q(cai);
			for (const l of [-1, 1]) o.push({
				p: [[c[0] + l * .02 * h * (1 + 2 * u), c[1] - .05 * h * Math.sin(u * Math.PI)], [c[0] + l * .035 * h * (1 + 2.4 * u), c[1] - .07 * h * Math.sin(u * Math.PI)]],
				fino: true,
				t: 3
			});
		}
	}
	return o;
};
const poca$1 = (x, y, w, u, t) => {
	if (u <= .02) return [];
	const r = w * Math.sqrt(u);
	const f = Array.from({ length: 21 }, (_, k) => {
		const g = k / 20 * TAU$6;
		const q = r * (1 + .16 * Math.sin(g * 3 + x) + .08 * Math.sin(g * 5));
		return [x + Math.cos(g) * q, y + Math.sin(g) * q * .2];
	});
	return [
		{
			f,
			k: 0
		},
		{
			f,
			k: .12,
			t: 1
		},
		{
			p: f,
			c: true,
			fino: true,
			t: 1
		},
		{
			p: [
				[x - r * .5, y - .02 * r],
				[x + .1 * r * Math.sin(t * 2 + x), y - .06 * r],
				[x + r * .4, y - .02 * r]
			],
			c: true,
			fino: true,
			t: 3
		}
	];
};
const emTorno = (a, D, alto, pitch, f) => ({
	p: [
		MEIO$1[0] + Math.sin(a * G$2) * D,
		alto,
		MEIO$1[1] - Math.cos(a * G$2) * D
	],
	yaw: -a,
	pitch,
	f
});
const noLado = (r, y, a) => [
	MEIO$1[0] + Math.sin(a * G$2) * r,
	y,
	MEIO$1[1] - Math.cos(a * G$2) * r
];
const casaNoSol = (R, t = 0) => {
	const bl = [];
	for (const [g, d, r, sd] of [
		[
			-24,
			32.5,
			4.2,
			71
		],
		[
			2,
			34,
			2.3,
			72
		],
		[
			-36,
			33,
			1.8,
			73
		]
	]) {
		const q = R.L.ponto([...noLado(d, 1.4 + r * .55, g)]);
		if (q) bl.push({
			f: roda(q.x + .3 * r * q.k, q.y + .62 * r * q.k, r * q.k * 1.15, 14, r * q.k * .22),
			k: .75,
			x: true
		}, ...caco(q.x, q.y, r * q.k, .5 + sd, sd));
	}
	return [
		{
			i: emVolta$1(R),
			ferve: 0
		},
		{
			i: covaPerto(R, .8),
			ferve: 0
		},
		{
			i: casaDado3d(R, {
				dano: 1,
				claro: true
			}, true),
			ferve: 0
		},
		{
			i: bl,
			ferve: 0
		}
	];
};
const PARA6 = 2.6;
const LADO6 = 1;
const GENTE6 = [
	{
		x: 34,
		y: 50.5,
		h: 26,
		l: 1,
		r: POVO$1[2],
		ta: .95,
		td: 4.85,
		n: 2
	},
	{
		x: 89,
		y: 50.5,
		h: 26,
		l: -1,
		r: POVO$1[1],
		ta: 1.1,
		td: 5.1,
		n: 3
	},
	{
		x: 16.5,
		y: 54.4,
		h: 30.2,
		l: 1,
		r: DA_MANTA,
		ta: .55,
		td: 4.35,
		n: 0
	},
	{
		x: 105,
		y: 54.4,
		h: 29.2,
		l: -1,
		r: DA_TRANCA,
		ta: .7,
		td: 4.6,
		rem: true,
		n: 1
	}
];
const jogador = (q, t) => {
	const { x, y, h, n } = q;
	const che = cl(t / q.ta);
	const corre = 1 - de(t, q.ta - .12, q.ta + .18);
	const X = x - (1 - che) * 1.55 * h * .8;
	const er = de(t, q.ta - .1, q.ta + .5);
	const im = salta(t, 2.3, PARA6);
	const ds = de(t, q.td, q.td + .75);
	const seg = t > PARA6 ? .004 * Math.sin(t * 23 + n) * (1 - ds) : 0;
	const fun = .03 * Math.sin(t * 1.9 + n) * er * (1 - im);
	const cor = [
		.2,
		-.45 + .02 * Math.sin(t * 17 + n),
		6 * Math.sin(t * 15 + n)
	];
	const tras = [
		-.39 - fun,
		-.64,
		34
	];
	const parou = [
		-.35,
		-.72 + seg,
		48
	];
	const fim = [
		.17,
		-.155,
		0
	];
	let b = cor.map((c, k) => mix(c, tras[k], er));
	if (er > 0 && er < 1) b[1] += .14 * Math.sin(er * Math.PI);
	b = b.map((c, k) => mix(c, parou[k], im));
	if (ds > 0) {
		const u = ds;
		const meio = [
			.16,
			-.6,
			16
		];
		b = b.map((_, k) => (1 - u) ** 2 * parou[k] + 2 * u * (1 - u) * meio[k] + u * u * fim[k]);
	}
	const s = .235 * h;
	const [bx, by] = [X + b[0] * h, y + b[1] * h];
	const at = noBalde(bx, by, s, b[2]);
	const la = de(ds, .45, .9);
	const alc = at(0, 1.62);
	const mE = [0, 1].map((k) => mix(at(mix(-.85, .5, er * (1 - ds)), mix(.12, 0, er * (1 - ds)))[k], alc[k], la));
	const mD = at(.96, .8);
	const planta = {
		le: [-32, -14],
		ld: [36, -4],
		be: [0, 0],
		bd: [0, 0],
		inc: -13,
		cab: 9
	};
	const freia = {
		le: [-30, -18],
		ld: [34, 2],
		be: [0, 0],
		bd: [20, 40],
		inc: -5,
		cab: -4
	};
	const quieto = {
		...EM_PE,
		le: [-8, -3],
		ld: [9, 4],
		bd: [16, 8],
		inc: 1,
		cab: -5
	};
	let p = mistura(planta, andando(X * .21 * (31 / h) + n, 1, .9), corre);
	p = mistura(p, freia, im);
	p = mistura(p, quieto, ds);
	const solta = ds > .4;
	const ros = 1;
	const f = figura(X, y, h, {
		...p,
		bd: solta ? p.bd : [70, 90]
	}, {
		...q.r,
		rosto: ros,
		vento: -.5 * corre + .6 * sopro$2(t, x),
		pasmo: de(t, 2.5500000000000003, 2.8000000000000003) * (1 - .75 * de(t, 4.2, 4.8)),
		pegaE: [
			mE[0],
			mE[1],
			er > .4 && ds < .5 ? 1 : -1
		],
		...solta ? {} : { pegaD: [
			mD[0],
			mD[1],
			-1
		] }
	});
	const bal = baldeM(bx, by, s, b[2], {
		remendo: q.rem,
		agua: 1,
		alca: la,
		t
	});
	const ded = la < .5 ? [...dedos(mE, mix(b[2] - 60, -150, er * (1 - ds)), h), ...solta ? [] : dedos(mD, b[2] + 10, h)] : dedos([alc[0], alc[1]], 0, h);
	const bei = noBalde(X + parou[0] * h, y + parou[1] * h, s, parou[2])(-1, .96);
	const cai = [
		...poca$1(bei[0] - .05 * h, y + .6, .12 * h, de(t, 3, 4.2), t),
		...f,
		...bal,
		...ded,
		...pinga(bei[0], bei[1], y + .6, h, t, 2.5, 13, .075, -.1, n * 7 + 1)
	];
	if (corre > .3) cai.push(...pinga(bx + .62 * s, by - s * .45, y, h, t, .05 + .1 * n, 5, .13, .42, n * 5));
	return cai;
};
const po6 = (t, hy, n) => {
	const op = de(t, 1.45, 2.95);
	const fim = de(t, 2.4, 6);
	const CX = 62;
	const abre = (x) => op * 1.9 * Math.exp(-(((x - CX) / (12 + 66 * op)) ** 2));
	const perto = (y) => 1 - .85 * suave((y - 42) / 12);
	const baixo = (y) => .8 * Math.exp(-(((y - 41) / 5) ** 2)) + .5 * Math.exp(-(((y - hy) / 4) ** 2));
	const q = (y, x, f) => mix(f * perto(y), baixo(y) * mix(1, .5, fim), op) - abre(x) * (1 - op);
	const vai = 1 + 1.6 * op;
	return n === 0 ? po(t, [
		{
			l: 190,
			v: [1.5, .8],
			g: .26,
			s: 3,
			lisa: true,
			d: (x, y) => q(y, x, 1.12)
		},
		{
			l: 128,
			v: [3.2, 1.4],
			g: .34,
			s: 8,
			a: 1.7,
			d: (x, y) => q(y, x, .62)
		},
		{
			l: 74,
			v: [6.5, 2.2],
			g: .46,
			s: 5,
			a: 1.8,
			d: (x, y) => q(y, x, .36)
		}
	]) : po(t, [{
		l: 104,
		v: [-8 * vai, 2.6],
		g: .42,
		s: 14,
		a: 1.9,
		d: (x, y) => q(y, x, .34) * (.6 + .8 * Math.abs(x - CX) / 60)
	}, {
		l: 56,
		v: [-15, 3.6],
		g: .54,
		s: 17,
		a: 2,
		d: (_x, y) => (.1 + .3 * cl((y - 20) / 20)) * perto(y) * (1 - op)
	}]);
};
const naoHaFogo = (t) => {
	const R = new Risco(emTorno(LADO6, 97, 48, -14, 73));
	R.dia = true;
	const h0 = R.L.ponto([
		DADO.x,
		0,
		1400
	]);
	const hy = h0 ? h0.y : 4;
	const g = [{
		i: nuvens(t + 30),
		ferve: 3,
		t: 0
	}, ...casaNoSol(R, t)];
	const lo = [];
	const RS = [
		POVO$1[1],
		POVO$1[2],
		POVO$1[3],
		POVO$1[0]
	];
	for (const [k, a] of [
		-112,
		-92,
		-74,
		-62,
		62,
		73,
		92,
		111
	].entries()) {
		const q = R.L.ponto(noLado(47 + 2 * hash(k, 3), ALTO, a + LADO6));
		if (!q) continue;
		const h = 5.4 * q.k;
		const l = a < 0 ? 1 : -1;
		const ds = de(t, 4.7 + .16 * k, 5.3 + .16 * k);
		const bx = q.x + mix(-.24, .17, ds) * h;
		const by = q.y - mix(.86, .17, ds) * h + .1 * Math.sin(t * 20 + k) * (1 - ds);
		const f = [...figura(q.x, q.y, h, mistura({
			...EM_PE,
			le: [-28, -12],
			ld: [32, 0],
			inc: -6
		}, EM_PE, ds), {
			...RS[k % 4],
			rosto: 1,
			pegaE: [
				bx,
				by - (ds > .5 ? .12 * h : 0),
				1
			],
			...ds < .5 ? { pegaD: [
				bx + .08 * h,
				by,
				-1
			] } : {}
		}), ...baldeM(bx, by, .24 * h, mix(52, 0, ds), {
			agua: 1,
			t
		})];
		lo.push(...(l < 0 ? espelha(f, q.x) : f).map((v) => v.t === void 0 || v.t < 4 ? {
			...v,
			t: 5
		} : v));
	}
	g.push({
		i: [],
		nev: [po6(t, hy, 0)]
	}, {
		i: lo,
		ferve: 2
	}, {
		i: [],
		nev: [po6(t, hy, 1)]
	});
	const po = R.L.ponto(pontoCasa(0, .44 * DADO.s, DADO.s));
	if (po && t > .8) {
		const ps = [
			[-8, 17],
			[30, 5],
			[70, -4],
			[88, 6],
			[74, 1],
			[po.x, po.y]
		];
		const u = cl((t - .8) / 3.2);
		const em = (v) => {
			const w = cl(v, 0, .99999) * (ps.length - 1);
			const k = Math.floor(w);
			const f = w - k;
			const P = (n) => ps[cl(n, 0, ps.length - 1)];
			return [0, 1].map((j) => .5 * (2 * P(k)[j] + (P(k + 1)[j] - P(k - 1)[j]) * f + (2 * P(k - 1)[j] - 5 * P(k)[j] + 4 * P(k + 1)[j] - P(k + 2)[j]) * f * f + (3 * P(k)[j] - P(k - 1)[j] - 3 * P(k + 1)[j] + P(k + 2)[j]) * f ** 3));
		};
		const e = 1 - (1 - u) ** 1.25;
		const [px, py] = u >= 1 ? ps[5] : em(e);
		const voa = 1 - de(t, 3.92, 4.3);
		const vai = em(e + .01)[0] - px;
		g.push({
			i: passaro(px, py - .4, 4.9, u < 1 ? vai >= 0 ? 1 : -1 : -1, voa, u > .86 ? .75 + .25 * Math.sin(t * 34) : Math.sin(t * 15), t),
			ferve: 2
		});
	}
	const ge = [];
	for (const q of GENTE6) {
		const f = jogador(q, t);
		ge.push(...q.l < 0 ? espelha(f, q.x) : f);
	}
	g.push({
		i: ge,
		ferve: 2
	});
	const gr = [];
	for (let k = 0; k < 150; k++) {
		if (hash(k, 9) < .7 * de(t, 2, 5.5)) continue;
		const v = 2.6 + 3 * hash(k, 2);
		gr.push({
			dot: [
				(hash(k, 1) * 140 + t * 3) % 134 - 7,
				(hash(k, 4) * 74 + t * v) % 74 - 12,
				.15 + .13 * hash(k, 6)
			],
			t: k % 3 ? 5 : 1
		});
	}
	g.push({ i: gr });
	return {
		g,
		dia: .95
	};
};
const CH9 = 41.5;
const TX9 = 63;
const CAM9 = (() => {
	const p = [
		[14.5, -26],
		[15.6, -19],
		[13.4, -12],
		[15.2, -5],
		[13.8, 2],
		[16, 9],
		[14.4, 16],
		[16.4, 23],
		[15, 30],
		[16.6, 35.6],
		[19, 38.4],
		[26, 39.4],
		[34, 39],
		[42, 39.9],
		[50, 39.5],
		[57, 40.4],
		[TX9, 41.2]
	];
	let x = TX9;
	for (let y = 44.5; y < 260; y += 3.1) {
		x += 2.6 * (hash(Math.round(y * 3), 5) - .5) + 1.1 * Math.sin(y * .085 + .6) - .03 * (x - 61);
		p.push([x, y]);
	}
	return p;
})();
const OCO9 = [
	0,
	118,
	21,
	11
];
const noCaminho = (d) => {
	for (let k = 1; k < CAM9.length; k++) {
		const l = Math.hypot(CAM9[k][0] - CAM9[k - 1][0], CAM9[k][1] - CAM9[k - 1][1]);
		if (d <= l) return [mix(CAM9[k - 1][0], CAM9[k][0], d / l), mix(CAM9[k - 1][1], CAM9[k][1], d / l)];
		d -= l;
	}
	return CAM9[CAM9.length - 1];
};
const xTrinca = (y) => {
	for (let k = 17; k < CAM9.length; k++) if (CAM9[k][1] >= y) {
		const a = CAM9[k - 1];
		const b = CAM9[k];
		return mix(a[0], b[0], cl((y - a[1]) / (b[1] - a[1])));
	}
	return CAM9[CAM9.length - 1][0];
};
const CHAO9 = CAM9.slice(0, 11).reduce((a, p, k) => a + (k ? Math.hypot(p[0] - CAM9[k - 1][0], p[1] - CAM9[k - 1][1]) : 0), 0);
const ATE9 = CAM9.slice(0, 17).reduce((a, p, k) => a + (k ? Math.hypot(p[0] - CAM9[k - 1][0], p[1] - CAM9[k - 1][1]) : 0), 0);
const CAMADAS = (() => {
	const o = [];
	let y = CH9;
	const q = rnd(616);
	for (let k = 0; y < 232; k++) {
		o.push([
			y,
			k === 0 ? .3 : [
				.13,
				.26,
				.07,
				.2
			][k % 4],
			k < 6 ? 5 : 4,
			k
		]);
		y += k === 0 ? 7 : 8 + 9 * q();
	}
	return o;
})();
const yCam = (k, x) => CAMADAS[k][0] + (k ? 1.5 * Math.sin(x * .055 + k * 1.7) + .7 * Math.sin(x * .19 + k * 3.1) + (x - 60) * .045 * (k % 3 === 1 ? 1.6 : .6) : .25 * Math.sin(x * .6));
const some9 = (y) => 1 - cl((y - 138) / 62);
const rocha9 = (cam) => {
	const o = [];
	const [a0, a1] = [cam - 12, cam + 62];
	const XS = Array.from({ length: 27 }, (_, k) => -8 + k * 5.3);
	CAMADAS.forEach(([y, k, tm], n) => {
		const y1 = CAMADAS[n + 1]?.[0] ?? y + 14;
		if (y1 < a0 - 8 || y > a1 + 8) return;
		const z = some9(y);
		if (z <= 0) return;
		const cima = XS.map((x) => [x, yCam(n, x)]);
		const baixo = XS.map((x) => [x, CAMADAS[n + 1] ? yCam(n + 1, x) : y1]);
		const f = [...cima, ...baixo.slice().reverse()];
		o.push({
			f,
			k: 0
		}, {
			f,
			k: k * z,
			t: tm
		});
		const q = rnd(n * 91 + 12);
		const meio2 = (x, u) => mix(yCam(n, x), CAMADAS[n + 1] ? yCam(n + 1, x) : y1, u);
		if (n === 0) {
			for (let m = 0; m < 34; m++) {
				const x = q() * 130 - 5;
				const c = meio2(x, .25 + .65 * q());
				o.push({
					f: roda(x, c, .5 + .9 * q(), 7, .4 + .5 * q()),
					k: .8,
					t: m % 3 ? 5 : 1
				});
			}
			for (let m = 0; m < 9; m++) {
				const x = 4 + q() * 116;
				const l = 6 + 9 * q();
				const d = q() - .5;
				o.push({
					p: [
						0,
						.3,
						.6,
						1
					].map((u) => [x + d * l * u + .8 * Math.sin(u * 7 + m), 42.1 + l * u]),
					c: true,
					fino: m % 3 > 0,
					t: 1
				}, {
					p: [
						[x + d * l * .4, 42.1 + l * .42],
						[x + d * l * .4 + 2.2, CH9 + l * .62],
						[x + d * l * .4 + 2.8, CH9 + l * .85]
					],
					c: true,
					fino: true,
					t: 5
				});
			}
			for (const [x, u] of [[92, .55], [31, .7]]) o.push(...cacoBarro(x, meio2(x, u), 2.1, x, 3));
		} else if (n % 4 === 1) {
			for (let x = -4 + q() * 6; x < 126; x += 8 + 11 * q()) o.push({
				p: [
					[x, meio2(x, 0)],
					[x + 1.4 * (q() - .5), meio2(x, .5)],
					[x + 1.6 * (q() - .5), meio2(x, 1)]
				],
				fino: z < .6 || q() < .5,
				t: z > .45 ? tm : 4
			});
			for (let x = -4; x < 126; x += 9 + 8 * q()) {
				const u = .3 + .4 * q();
				o.push({
					p: [[x, meio2(x, u)], [x + 5 + 4 * q(), meio2(x + 7, u)]],
					fino: true,
					t: 4
				});
			}
		} else if (n % 4 === 2) for (let m = 0; m < 24 * z; m++) {
			const x = q() * 130 - 5;
			const c = meio2(x, .18 + .64 * q());
			const r = .9 + 1.9 * q();
			const f2 = Array.from({ length: 9 }, (_, j) => {
				const g = j / 9 * TAU$6;
				const w = r * (.8 + .35 * hash(j + m, n));
				return [x + Math.cos(g) * w * 1.35, c + Math.sin(g) * w * .75];
			});
			o.push({
				f: f2,
				k: 0
			}, {
				f: f2,
				k: .36 * z,
				t: tm
			}, {
				p: [...f2, f2[0]],
				c: true,
				fino: true,
				t: z > .5 ? 1 : 4
			});
		}
		else if (n % 4 === 3) {
			for (let m = 0; m < 5; m++) {
				const x = 6 + q() * 110;
				const c = meio2(x, .3 + .4 * q());
				const w = 1.5 + 1.3 * q();
				const a0 = q() * TAU$6;
				if (Math.abs(x - xTrinca(c)) < 6) continue;
				const e = Array.from({ length: 24 }, (_, j) => {
					const g = a0 + j * .52;
					const v = w * (1 - j / 26);
					return [x + Math.cos(g) * v, c + Math.sin(g) * v * .85];
				});
				o.push({
					p: e,
					c: true,
					fino: true,
					t: z > .5 ? 1 : 4
				});
				for (let j = 0; j < 9; j++) o.push({
					p: [e[j], [mix(x, e[j][0], .62), mix(c, e[j][1], .62)]],
					fino: true,
					t: tm
				});
			}
			for (let m = 0; m < 16 * z; m++) {
				const x = q() * 130 - 5;
				const u = .12 + .76 * q();
				const l = 2 + 7 * q();
				o.push({
					p: [[x, meio2(x, u)], [x + l, meio2(x + l, u)]],
					fino: true,
					t: 4
				});
			}
		} else for (let m = 0; m < 26 * z; m++) {
			const x = q() * 130 - 5;
			const u = .12 + .76 * q();
			const l = 2 + 7 * q();
			o.push({
				p: [
					[x, meio2(x, u)],
					[x + l * .5, meio2(x + l * .5, u) - .15],
					[x + l, meio2(x + l, u)]
				],
				c: true,
				fino: true,
				t: m % 4 ? 4 : tm
			});
		}
		o.push({
			p: cima,
			c: true,
			...n === 0 ? { e: .95 } : {
				fino: z < .55,
				e: .4,
				t: z > .7 ? 1 : tm
			}
		});
	});
	if (a1 > 196) o.push({
		f: [
			[-8, 214],
			[128, 214],
			[128, 330],
			[-8, 330]
		],
		k: 0
	});
	return o;
};
const trinca9 = (cam) => {
	const o = [];
	const e = [];
	const d = [];
	for (let y = Math.max(41.3, cam - 14); y < cam + 64; y += 1.9) {
		const w = (mix(1.9, .75, cl((y - CH9) / 60)) + .9 * hash(Math.round(y * 7), 2)) * (y < 43.5 ? 1.7 : 1) * cl((232 - y) / 40, .25, 1);
		const x = xTrinca(Math.max(41.6, y));
		e.push([x - w, y]);
		d.push([x + w * (.8 + .4 * hash(Math.round(y * 5), 8)), y]);
	}
	if (e.length < 2) return o;
	o.push({
		f: [...e, ...d.reverse()],
		k: 0
	});
	const troca = (p, a) => {
		for (let k = 0; k + 1 < p.length; k += 3) {
			const z = some9(p[k][1]);
			if (z > .02) o.push({
				p: p.slice(k, k + 4),
				fino: z < .75 || a > 0,
				e: .4,
				t: z > .6 ? 1 : z > .25 ? 5 : 4
			});
		}
	};
	troca(e, 0);
	troca(d.slice().reverse(), 1);
	for (let y = 50.5; y < 176; y += 13) {
		if (y < cam - 12 || y > cam + 62) continue;
		const l = hash(Math.round(y), 4) > .5 ? 1 : -1;
		const x = xTrinca(y);
		const p = [
			[x + l, y],
			[x + l * 4, y + 2.4],
			[x + l * 6.2, y + 2.1],
			[x + l * 9.5, y + 5.4]
		];
		o.push({
			p,
			apaga: true,
			e: 1
		}, {
			p,
			fino: true,
			t: some9(y) > .6 ? 5 : 4
		});
	}
	const [, gy0, rx, ry] = OCO9;
	if (gy0 + ry > cam - 14 && gy0 - ry < cam + 62) {
		const gx = xTrinca(gy0) + 3;
		const f = Array.from({ length: 34 }, (_, k) => {
			const g = k / 34 * TAU$6;
			const r = 1 + .16 * Math.sin(g * 3 + 1) + .09 * Math.sin(g * 7);
			return [gx + Math.cos(g) * rx * r, gy0 + Math.sin(g) * ry * (Math.sin(g) > 0 ? .8 : r)];
		});
		o.push({
			f,
			k: 0
		}, {
			p: [...f, f[0]],
			c: true,
			e: .55,
			t: 1
		});
		for (let k = 0; k < 9; k++) {
			const x = gx - rx * .78 + k * rx * .2;
			const y = gy0 - ry * Math.sqrt(Math.max(0, 1 - ((x - gx) / rx) ** 2)) * 1.02 - .4;
			const l = 2 + 3.4 * hash(k, 77);
			const w = .9;
			if (Math.abs(x - xTrinca(gy0 - ry)) < 2) continue;
			const c = [
				[x - w, y],
				[x + .1, y + l],
				[x + w, y]
			];
			o.push({
				f: c,
				k: .3,
				t: 5
			}, {
				p: c,
				t: 5
			});
		}
	}
	return o;
};
const RODA9 = [
	{
		x: 53,
		y: 33.6,
		h: 24,
		l: 1,
		r: POVO$1[1],
		t0: .55,
		b: -.3,
		m: "junta"
	},
	{
		x: 73.5,
		y: 33.6,
		h: 23.5,
		l: -1,
		r: POVO$1[2],
		t0: .7,
		b: -.32
	},
	{
		x: 40.5,
		y: 36,
		h: 26.5,
		l: 1,
		r: POVO$1[3],
		t0: .4
	},
	{
		x: 87.5,
		y: 36,
		h: 26,
		l: -1,
		r: {
			...POVO$1[1],
			listras: 3
		},
		t0: .62,
		b: -.34,
		m: "junta"
	},
	{
		x: 28,
		y: 38.6,
		h: 28.5,
		l: 1,
		r: DA_TRANCA,
		t0: .3,
		b: .67,
		rem: true,
		m: "ombro"
	},
	{
		x: 107.5,
		y: 38.6,
		h: 29,
		l: -1,
		r: DA_MANTA,
		t0: .6,
		m: "junta"
	}
];
const aLuzDesce = (t) => {
	const cab = t < 1 ? CHAO9 - 24 * (1 - t) : t < 2.3 ? mix(CHAO9, ATE9, (t - 1) / 1.3) : ATE9 + 34 * (t - 2.3) * (1 - cl((t - 2.3) / .6)) + 197.5 * cl((t - 2.3) / 4.3) ** 1.5;
	const [hx, hy] = noCaminho(cab);
	const cam = Math.max(0, hy - mix(41, 27, de(t, 2.7, 4.3))) * de(t, 2.65, 3.6);
	const fundo = cl((hy - 120) / 90);
	const g = [];
	if (cam < 60) {
		const ceu9 = [...nuvens(t + 66)];
		const lg = [];
		const se = [
			[-6, 25],
			[12, 22],
			[30, 24.4],
			[46, 21.4],
			[66, 23.8],
			[84, 20.8],
			[102, 23.6],
			[126, 21.6],
			[126, 30],
			[-6, 30]
		];
		lg.push({
			f: se,
			k: 0
		}, {
			f: se,
			k: .14,
			t: 4
		}, {
			p: se.slice(0, 8),
			c: true,
			fino: true,
			t: 5
		});
		const pr = [
			[-6, 28],
			[126, 28],
			[126, 60],
			[-6, 60]
		];
		lg.push({
			f: pr,
			k: 0
		}, {
			f: pr,
			k: .2,
			t: 5
		}, {
			p: [[-6, 28], [126, 28]],
			e: .4,
			t: 1
		}, {
			p: Array.from({ length: 73 }, (_, k) => [-6 + k * 1.85, k % 2 ? 28.8 : 30]),
			fino: true,
			t: 5
		});
		for (const [x, h, l] of [
			[
				34,
				9,
				1
			],
			[
				47,
				8.6,
				1
			],
			[
				60,
				9,
				1
			],
			[
				68,
				8.4,
				-1
			],
			[
				80,
				9,
				-1
			],
			[
				96,
				8.8,
				-1
			],
			[
				118,
				9,
				-1
			]
		]) lg.push(...figura(x, 28.4, h, {
			...EM_PE,
			cab: l * 10
		}, {
			...POVO$1[Math.round(x) % 4],
			rosto: l,
			vento: sopro$2(t, x)
		}).map((q) => q.t === void 0 || q.t < 4 && q.t >= 0 ? {
			...q,
			t: 5
		} : q), ...baldeM(x - l * 3, 27.6, 1.9, 0, { agua: 1 }).map((q) => ({
			...q,
			t: 5
		})));
		for (const [a, b] of [[[20, 32], [128, 31]], [[20, 36], [128, 35.4]]]) lg.push({
			p: [a, b],
			fino: true,
			t: 4
		});
		for (let k = 0; k < 9; k++) {
			const x = 22 + k * 13;
			lg.push({
				p: [[mix(63, x, .8), 28.4], [mix(63, x, 1.45), 41.5]],
				fino: true,
				t: 4
			});
		}
		g.push({
			i: ceu9,
			ferve: 3,
			t: 0,
			dy: -cam
		}, {
			i: lg,
			ferve: 3,
			dy: -cam
		});
		const pa = [];
		const fa = [
			[-8, -40],
			[21, -40],
			[21, 36],
			[-8, 39.4]
		];
		pa.push({
			f: [
				[21, 36],
				[21, -40],
				[25.5, -40],
				[25.5, 33.6]
			],
			k: 0
		}, {
			f: [
				[21, 36],
				[21, -40],
				[25.5, -40],
				[25.5, 33.6]
			],
			k: .12,
			t: 5
		}, {
			p: [
				[25.5, -40],
				[25.5, 33.6],
				[21, 36]
			],
			e: .5
		}, {
			f: fa,
			k: 0
		}, {
			f: fa,
			k: .5,
			t: 0
		});
		for (let k = 0; k < 14; k++) {
			const y = 36 - k * 5.6;
			const y2 = 39.4 - k * 5.9;
			pa.push({
				p: [[21, y], [-8, y2]],
				apaga: true,
				fino: true
			});
			for (const x of [2, 13]) {
				const xx = x + k % 2 * 5.4;
				const u = (21 - xx) / 29;
				pa.push({
					p: [[xx, mix(y, y2, u)], [xx, mix(y - 5.6, y2 - 5.9, u)]],
					apaga: true,
					fino: true
				});
			}
		}
		const pi = roda(2, 3, 7.4, 26, 7.8);
		pa.push({
			f: pi,
			k: 0
		}, {
			p: pi,
			e: .7
		}, {
			p: roda(1.4, 3.4, 6.2, 20, 6.6).slice(12),
			c: true,
			fino: true,
			t: 5
		});
		pa.push({
			p: [
				[21, -40],
				[21, 36],
				[-8, 39.4]
			],
			e: .9
		});
		const ra = CAM9.slice(0, 11);
		pa.push({
			p: ra,
			apaga: true,
			e: 1.7
		}, {
			p: ra.map(([x, y]) => [x + 1, y]),
			fino: true,
			t: 3
		});
		for (const k of [
			2,
			5,
			7
		]) {
			const [x, y] = ra[k];
			const l = k % 2 ? -1 : 1;
			pa.push({
				p: [
					[x, y],
					[x + l * 3, y + 2],
					[x + l * 4.4, y + 4.8]
				],
				apaga: true,
				e: .8
			});
		}
		g.push({
			i: pa,
			ferve: 0,
			dy: -cam
		});
		const ge = [];
		let antes = 0;
		for (const [n, q] of RODA9.entries()) {
			const { x, y, h, l } = q;
			if (q.m === "ombro") antes = ge.length;
			const b = de(t, q.t0 + .35, q.t0 + 1.15);
			const o = [{
				f: roda(x + .08 * h, y, .19 * h, 12, .028 * h),
				k: .8,
				x: true
			}];
			if (q.b) o.push(...poca$1(x + q.b * h, y + .3, .15 * h, 1, t), ...baldeM(x + q.b * h, y - .115 * h, .235 * h, 0, {
				remendo: q.rem,
				agua: 1,
				t
			}));
			const jun = q.m === "junta";
			const mao = [x + .075 * h, y - (.445 + .006 * Math.sin(t * 1.7 + n)) * h];
			o.push(...figura(x, y, h, {
				...EM_PE,
				inc: 2 + 4 * b,
				cab: 2 + 28 * b,
				be: [-8, 6],
				bd: [10, 14]
			}, {
				...q.r,
				rosto: 1,
				vento: .5 * sopro$2(t, x),
				...jun ? {
					pegaE: [
						mao[0],
						mao[1],
						-1
					],
					pegaD: [
						mao[0] + .01 * h,
						mao[1] - .012 * h,
						-1
					]
				} : q.m === "ombro" ? { pegaE: [
					x + .262 * h,
					y - .385 * h,
					-1
				] } : {}
			}));
			ge.push(...l < 0 ? espelha(o, x) : o);
		}
		{
			const b = de(t, .1, .8);
			const x = 33.6;
			const c = figura(x, 39.8, 19.4, {
				...EM_PE,
				inc: 3 + 6 * b,
				cab: 4 + 22 * b,
				be: [-10, 14],
				bd: [20, 40]
			}, {
				...A_CRIANCA,
				cabeca: 1.12,
				rosto: 1,
				vento: .5 * sopro$2(t, x)
			});
			ge.splice(antes, 0, ...c);
		}
		g.push({
			i: ge,
			ferve: 3,
			dy: -cam
		});
	}
	g.push({
		i: rocha9(cam),
		ferve: 0,
		dy: -cam
	}, {
		i: trinca9(cam),
		ferve: 0,
		dy: -cam
	});
	const ag = [];
	const filete = (p, e, sd) => {
		ag.push({
			p,
			c: true,
			apaga: true,
			e: e + .9
		}, {
			p,
			c: true,
			e,
			t: 1
		});
		for (let k = 1; k < p.length; k++) {
			const u = (t * 2.4 + hash(k, sd)) % 1;
			ag.push({
				p: [[mix(p[k - 1][0], p[k][0], u * .7), mix(p[k - 1][1], p[k][1], u * .7)], [mix(p[k - 1][0], p[k][0], u * .7 + .3), mix(p[k - 1][1], p[k][1], u * .7 + .3)]],
				e: e * 1.1,
				t: 3
			});
		}
	};
	if (cam < 60) {
		filete([[30, 38.6], ...CAM9.slice(12, 17)], .7, 1);
		filete([
			[112, 39.4],
			[100, 40.4],
			[88, 39.7],
			[77, 40.6],
			[69, 40.4],
			[63.6, 41.2]
		], .7, 2);
		filete([
			[80, 37],
			[75, 38.4],
			[68, 39.4],
			[TX9, 41]
		], .45, 3);
	}
	const des = [];
	const [, gy0, , ry] = OCO9;
	const teto = gy0 - ry + 1;
	const poc = gy0 + ry * .66;
	const ate = mix(hy + 4, 196, de(t, 5.4, 6));
	for (let y = Math.max(41.1, cam - 12); y < Math.min(ate, cam + 62); y += 2.1) {
		if (y > teto && y < poc) continue;
		des.push([xTrinca(Math.max(41.6, y)) + .3 * Math.sin(y * .9 + t * 9), y]);
	}
	for (let k = 1; k < des.length; k++) if (des[k][1] - des[k - 1][1] < 3) {
		const z = some9(des[k][1]);
		ag.push({
			p: [des[k - 1], des[k]],
			fino: true,
			t: hash(k, Math.floor(t * 12)) > .72 ? 3 : z > .55 ? 1 : z > .2 ? 5 : 4
		});
	}
	if (ate > teto && gy0 + ry > cam - 12) {
		const x = xTrinca(teto);
		for (let k = 0; k < 7; k++) {
			const u = (t * 1.5 + k / 7) % 1;
			const y = mix(teto, poc, u * u);
			if (y < ate) ag.push({
				p: [[x, y - 1.1 * u], [x, y]],
				e: .45,
				t: 3
			});
		}
		if (ate > poc) {
			const f = roda(x + 1, poc + .4, 11, 22, 1.5);
			ag.push({
				f,
				k: 0
			}, {
				f,
				k: .16,
				t: 1
			}, {
				p: f,
				fino: true,
				t: 1
			});
			for (const m of [0, .5]) {
				const u = (t * 1.5 + m) % 1;
				ag.push({
					p: roda(x, poc + .4, 1 + 8 * u, 18, .2 + 1.1 * u),
					fino: true,
					t: u < .5 ? 3 : 5
				});
			}
		}
	}
	g.push({
		i: ag,
		dy: -cam
	});
	const lz = [];
	const N = Math.round(linha(t, [
		[0, 40],
		[4.1, 34],
		[5.4, 9],
		[6.2, 1],
		[9, 1]
	]));
	for (let k = 0; k < N; k++) {
		const p = noCaminho(cab - k * 3.7 - .6 * Math.sin(k * 2.7));
		if (p[1] < cam - 12) continue;
		const naGruta = p[1] > teto && p[1] < poc;
		const r = (k === 0 ? .8 : .46 + .22 * hash(k, 3)) * (.88 + .12 * Math.sin(t * 8 + k * 2)) * (k === 0 ? 1 - .72 * de(t, 5.8, 6.6) : 1);
		if (t > 6.62) break;
		lz.push({
			dot: [
				naGruta ? xTrinca(teto) : p[0],
				p[1],
				r
			],
			t: 7
		});
	}
	g.push({
		i: lz,
		dy: -cam
	});
	for (const x of g) x.i = espelha(x.i, 60);
	return {
		g,
		dia: .9 * (1 - fundo),
		escuro: .85 * fundo
	};
};
// src/ui/conto/baldes4.ts
const FILA$1 = [
	DA_TRANCA,
	{
		...POVO$1[1],
		cheio: .62
	},
	{
		saia: .25,
		listras: 3,
		cabelo: "pano",
		cheio: .36
	},
	{
		saia: .1,
		listras: 2,
		cabelo: "curto",
		barba: true
	},
	DA_MANTA,
	{
		saia: .24,
		listras: 1,
		cabelo: "solto",
		cheio: .6
	},
	{
		saia: .12,
		listras: 3,
		cabelo: "curto",
		cheio: .3
	},
	{
		saia: .26,
		listras: 2,
		cabelo: "coque",
		cheio: .5
	},
	{
		saia: .09,
		listras: 1,
		cabelo: "curto",
		cheio: .7
	}
];
const ALTO4 = [
	32.6,
	34.4,
	31.6,
	34.8,
	34,
	32,
	35,
	31,
	34
];
const graosNoAr = (t, n, vx, sd = 0) => Array.from({ length: n }, (_, k) => ({
	dot: [
		((hash(k, 1 + sd) * 140 + t * vx * (.6 + .8 * hash(k, 3 + sd))) % 140 + 140) % 140 - 10,
		(hash(k, 2 + sd) * 74 + t * (1.5 + 2.4 * hash(k, 4 + sd))) % 74 - 12,
		.13 + .13 * hash(k, 5 + sd)
	],
	t: k % 3 ? 5 : 1
}));
const Y3 = 26.6;
const PUXAM = [
	{
		x: 99,
		h: 31.6,
		y: 23.2,
		r: {
			...POVO$1[1],
			cheio: .62
		},
		ent: .25,
		sai: .75,
		ped: 1.15,
		l: -1
	},
	{
		x: 75,
		h: 30.8,
		y: 22.8,
		r: {
			saia: .25,
			listras: 3,
			cabelo: "pano",
			cheio: .36
		},
		ent: 1,
		sai: 1.35,
		ped: 1.7,
		l: -1
	},
	{
		x: 52,
		h: 31.6,
		y: 23.2,
		r: {
			saia: .1,
			listras: 2,
			cabelo: "curto",
			barba: true
		},
		ent: 1.6,
		sai: 1.85,
		ped: 2.15,
		l: -1
	}
];
const ondas3 = (x, y, t, t0, w) => {
	const o = [];
	for (let k = 0; k < 4; k++) {
		const s = t - t0 - k * .2;
		if (s < 0 || s > 1.5) continue;
		const r = w * (.5 + 2.6 * s ** .8);
		const p = roda(x, y, r, 30, r * .24);
		for (let m = 0; m < 30; m += 3) if (hash(m, k + Math.round(x)) > s / 1.5 * 1.05) o.push({
			p: p.slice(m, m + 4),
			c: true,
			fino: s > .35,
			e: .45,
			t: s < .5 ? 3 : s < 1 ? 1 : 5
		});
	}
	const s = t - t0;
	if (s > 0 && s < .5) for (let k = 0; k < 9; k++) {
		const u = s / (.3 + .2 * hash(k, 8));
		if (u > 1) continue;
		const v = (hash(k, 9) - .5) * 3.4 * w;
		const at = (q) => [x + v * q, y - w * (1.6 + 1.8 * hash(k, 7)) * 4 * q * (1 - q) * .6];
		o.push({
			p: [at(Math.max(0, u - .16)), at(u)],
			e: .4,
			t: 3
		});
	}
	return o;
};
const escorre = (bx, by, s, ang, ate, t, sd, f = 1) => {
	const o = [];
	const at = noBalde(bx, by, s, ang);
	for (let k = 0; k < Math.round(9 * f); k++) {
		const a = [
			-.96,
			-.6,
			.1,
			.55,
			.98
		][k % 5];
		const u = (t * 2.6 + hash(k, sd)) % 1;
		const p = at(a, a * a > .8 ? .9 : -.1);
		const y = mix(p[1], ate, u * u);
		o.push({
			p: [[p[0], y - .5 - 1.6 * u], [p[0], y]],
			fino: k % 2 > 0,
			e: .4,
			t: 3
		});
	}
	return o;
};
const enchem = (t) => {
	const g = [];
	const R = new Risco({
		p: [
			1.2,
			2.5,
			-9
		],
		yaw: 0,
		pitch: -4,
		f: 92
	});
	const q = rnd(331);
	for (let x = -14; x < 18; x += 4.6 + q()) {
		const h = 3 + q() * 1.6;
		const z = 8 + 1.4 * q();
		R.bota(R.dist(x, 1, z), R.caixa(x, 0, z, x + 4.5, h, z + 5, {
			fr: .16,
			na: fachada(R, Math.round(x * 5) + 3, 0, h, 15, true)
		}), true);
	}
	R.o.sort((a, b) => b.d - a.d);
	const fu = R.o.flatMap((o) => o.i).filter((v) => v.t !== 6);
	g.push({
		i: noTom(fu, 5),
		ferve: 0
	});
	const co = [];
	for (const [t0, h, n] of [
		[
			-.6,
			20,
			5
		],
		[
			.9,
			21,
			1
		],
		[
			1.9,
			20,
			7
		],
		[
			2.8,
			21,
			6
		]
	]) {
		const x = -8 + (t - t0) * 44;
		if (x > -12 && x < 134) co.push(...comBalde(x, 21.4, h, x * .3, 1, FILA$1[n], {
			corre: .8,
			t,
			vento: -.5
		}));
	}
	g.push({
		i: [],
		nev: [po(t, [{
			l: 110,
			v: [-7, 1.2],
			g: .36,
			s: 2,
			d: (_x, y) => .5 - .02 * (y - 4)
		}, {
			l: 160,
			v: [-4, .6],
			g: .3,
			s: 11,
			lisa: true,
			d: (_x, y) => .55 * cl((24 - y) / 20)
		}])]
	}, {
		i: noTom(co, 1),
		ferve: 2
	}, {
		i: [],
		nev: [po(t, [{
			l: 130,
			v: [-13, 1.6],
			g: .4,
			s: 5,
			d: (_x, y) => .14 * cl((26 - y) / 10)
		}])]
	});
	const be = [];
	const top = [
		[-8, 19.4],
		[128, 19.4],
		[128, 23.6],
		[-8, 23.6]
	];
	const par = [
		[-8, 23.6],
		[128, 23.6],
		[128, Y3],
		[-8, Y3]
	];
	be.push({
		f: top,
		k: 0
	}, {
		f: top,
		k: .34,
		t: 5
	}, {
		f: par,
		k: 0
	}, {
		f: par,
		k: .2,
		t: 5
	});
	for (let k = 0; k < 13; k++) be.push({
		p: [[-6 + k * 11, 23.6], [mix(60, -6 + k * 11, .9), 19.4]],
		fino: true,
		t: 4
	}, {
		p: [[-2 + k * 10.4, 23.8], [-2 + k * 10.4, 25.6]],
		fino: true,
		t: 5
	}, {
		p: [[3 + k * 10.4, 25.6], [3 + k * 10.4, Y3]],
		fino: true,
		t: 5
	});
	be.push({
		p: [[-8, 25.6], [128, 25.6]],
		fino: true,
		t: 5
	}, {
		p: [[-8, 23.6], [128, 23.6]],
		e: .7
	}, {
		p: [[-8, 19.4], [128, 19.4]],
		fino: true,
		t: 5
	});
	const ag = [{
		f: [
			[-8, Y3],
			[128, Y3],
			[128, 64],
			[-8, 64]
		],
		k: 0
	}, {
		f: [
			[-8, Y3],
			[128, Y3],
			[128, 64],
			[-8, 64]
		],
		k: .09,
		t: 4
	}];
	for (let k = 0; k < 24; k++) {
		const x = -4 + k * 5.6;
		for (let m = 0; m < 3; m++) ag.push({
			p: [[x + .6 * Math.sin(t * 3 + k + m * 2), 27.200000000000003 + m * 1.9], [x + .6 * Math.sin(t * 3 + k + m * 2 + 1), 28.5 + m * 1.9]],
			fino: true,
			t: m ? 4 : 5
		});
	}
	const n0 = rnd(78);
	const agit = .4 + .6 * de(t, .3, 2);
	for (let k = 0; k < 120; k++) {
		const u = n0();
		const y = 27.5 + 34 * u ** 1.35;
		const l = (1.2 + 7 * u) * (.4 + .8 * n0());
		const x = ((n0() * 142 - t * (2.4 + 4 * u)) % 142 + 142) % 142 - 10;
		ag.push({
			p: [
				-1,
				-.5,
				0,
				.5,
				1
			].map((a) => [x + a * l, y + (.14 + .32 * u) * agit * Math.sin(t * 3.4 + a * 2.6 + k)]),
			c: true,
			fino: k % 5 > 0 || u < .5,
			e: .4,
			t: k % 4 === 0 ? 1 : k % 4 === 1 ? 5 : 4
		});
	}
	ag.push({
		p: Array.from({ length: 46 }, (_, k) => [-8 + k * 3, Y3 + .18 * Math.sin(k * 1.9 + t * 4)]),
		c: true,
		fino: true,
		t: 1
	});
	g.push({
		i: be,
		ferve: 0
	}, {
		i: ag,
		ferve: 0
	});
	for (const p of PUXAM) {
		const s = .235 * p.h;
		const o = [];
		const X = p.x;
		const wx = X + .29 * p.h;
		const wy = 28;
		const mer = de(t, p.ent - .28, p.ent) * (1 - de(t, p.sai, p.sai + .24));
		const sob = de(t, p.sai, p.ped);
		const px = X + .31 * p.h;
		const x = mix(wx, px, sob);
		const y = mix(mix(18.4, wy, de(t, p.ent - .28, p.ent + .1)), 23 - .5 * s, sob) - 3.4 * Math.sin(sob * Math.PI);
		const cheio = t > p.ent + .1;
		const ang = 28 * Math.sin(cl((t - p.ent + .28) / .5) * Math.PI) + 5 * Math.sin(sob * Math.PI);
		const at = noBalde(x, y, s, ang);
		const pose = {
			le: [22, -80],
			ld: [10, -86],
			be: [30, 40],
			bd: [30, 40],
			inc: mix(mix(16, 54, de(t, p.ent - .3, p.ent)), 12, sob),
			cab: 8
		};
		const m1 = at(-.7, 1.12);
		const m2 = at(.6, 1.14);
		o.push(...figura(X, p.y, p.h, pose, {
			...p.r,
			rosto: 1,
			vento: .6 * sopro$2(t, X),
			pegaE: [
				m1[0],
				m1[1],
				-1
			],
			pegaD: [
				m2[0],
				m2[1],
				-1
			]
		}));
		const b = baldeM(x, y, s, ang, {
			agua: cheio ? 1 : 0,
			alca: 0,
			t
		});
		if (mer > .1 && sob < .2) {
			const ny = 28.8;
			b.push({
				f: [
					[x - s, ny],
					[x + s, ny],
					[x + s, ny + s * 1.6],
					[x - s, ny + s * 1.6]
				],
				k: 0
			}, {
				p: roda(x, ny, .62 * s, 16, .16 * s),
				e: .5,
				t: 3
			});
		}
		o.push(...b, ...dedos(m1, 8, p.h), ...dedos(m2, -8, p.h));
		if (sob > .02 && t < p.ped + 1.1) o.push(...escorre(x, y, s, ang, sob < .6 ? 28.6 : 23.4, t, Math.round(X), 1 - .7 * de(t, p.ped, p.ped + 1)));
		const esp = (d) => o.map((v) => d > 0 ? v : v);
		g.push({
			i: esp(p.l),
			ferve: 2
		}, { i: [...ondas3(wx, 29, t, p.ent, .5 * s), ...ondas3(wx, 29, t, p.sai, .5 * s)] });
	}
	const la = [];
	const topo = [
		[-8, 47],
		[36, 47],
		[41, 41.4],
		[-8, 41.4]
	];
	const lado = [
		[36, 47],
		[41, 41.4],
		[41, 47],
		[36, 54]
	];
	const fr = [
		[-8, 47],
		[36, 47],
		[36, 54],
		[-8, 54]
	];
	la.push({
		f: topo,
		k: 0
	}, {
		f: topo,
		k: .5,
		t: 0
	}, {
		f: fr,
		k: 0
	}, {
		f: fr,
		k: .22,
		t: 5
	}, {
		f: lado,
		k: 0
	}, {
		f: lado,
		k: .12,
		t: 5
	});
	for (const x of [7, 21]) la.push({
		p: [[x, 47], [x + 2.6, 41.4]],
		apaga: true,
		fino: true
	}, {
		p: [[x, 47], [x, 54]],
		fino: true,
		t: 5
	});
	la.push({
		p: Array.from({ length: 27 }, (_, k) => [-7 + k * 1.64, k % 2 ? 48.2 : 49.7]),
		fino: true,
		t: 1
	}, {
		p: [
			[-8, 47],
			[36, 47],
			[41, 41.4],
			[-8, 41.4]
		],
		e: .6
	}, {
		p: [[36, 47], [36, 54]],
		e: .6
	}, {
		p: [[41, 41.4], [41, 47]],
		e: .5
	}, {
		p: Array.from({ length: 16 }, (_, k) => [-8 + k * 2.95, 54 + .24 * Math.sin(k * 2 + t * 4)]),
		c: true,
		t: 1
	}, {
		p: [
			[36, 54],
			[38.6, 50.4 + .24 * Math.sin(t * 4)],
			[41, 47]
		],
		c: true,
		t: 1
	});
	g.push({
		i: la,
		ferve: 0
	});
	const h = 37;
	const s = .235 * h;
	const E = 2.15;
	const S = 2.6;
	const P = 3.4;
	const WX = 47;
	const WY = 45.6;
	const des = de(t, 1.65, E);
	const sob = cl((t - S) / .6);
	const pou = de(t, 3.1, P);
	const br = .5 * de(sob, 0, .45) + .5 * de(sob, .55, 1);
	const bx = mix(mix(mix(29, WX, des), 45, br), 28.6, pou);
	const by = mix(mix(mix(30, 47, des), 32.4, br), 46.4 - .5 * s, pou) - 4 * Math.sin(pou * Math.PI);
	const ang = mix(0, 30, de(t, 2.05, 2.25) * (1 - de(t, 2.3, S))) + 5 * Math.sin(t * 9) * br * (1 - pou);
	const at = noBalde(bx, by, s, ang);
	const cheio = t > 2.25;
	const no = at(0, 1.72);
	const X = 18;
	const mp = [mix(mix(29, 34.6, des), 28.8, pou), mix(mix(24, 27, des), 27.6, pou)];
	const alt = (f) => 2.4 * Math.sin((sob * 2 + f) * Math.PI) * (sob > 0 && sob < 1 ? 1 : 0);
	const d0 = Math.hypot(no[0] - mp[0], no[1] - mp[1]) || 1;
	const naCorda = (d) => [mp[0] + (no[0] - mp[0]) / d0 * d, mp[1] + (no[1] - mp[1]) / d0 * d];
	const mE = naCorda(-.6 + alt(0));
	const mD = naCorda(Math.min(3.2, d0 * .7) + alt(1));
	const inc = mix(mix(8, 27, des), 7, br) + 5 * Math.sin(sob * 2 * Math.PI) * (sob < 1 ? 1 : 0);
	const el = figura(X, 45.4, h, {
		le: [18, -82],
		ld: [6, -88],
		be: [40, 60],
		bd: [44, 66],
		inc: mix(inc, 15, pou),
		cab: 10
	}, {
		...DA_TRANCA,
		rosto: 1,
		vento: .5 * sopro$2(t, 20),
		pegaE: [
			mE[0],
			mE[1],
			-1
		],
		pegaD: [
			mD[0],
			mD[1],
			-1
		]
	});
	const b = baldeM(bx, by, s, ang, {
		remendo: true,
		agua: cheio ? 1 : 0,
		alca: 1,
		t
	});
	if (t > 2.03 && br < .16) {
		const ny = 45;
		b.push({
			f: [
				[bx - s, ny],
				[bx + s, ny],
				[bx + s, 59.7815],
				[bx - s, 59.7815]
			],
			k: 0
		}, {
			p: roda(bx, ny, .66 * s, 18, .18 * s),
			e: .55,
			t: 3
		});
	}
	const cp = [
		[mE[0] - 1.4, mE[1] + 4 + pou * 2],
		mE,
		mD,
		no
	];
	const corda = [{
		p: [
			[8, 45.6],
			[14, 46.4],
			[21, 45.8],
			[24, 44.2],
			[mE[0] - 2.4, mE[1] + 10],
			...cp
		],
		c: true,
		e: 1.2,
		apaga: true
	}, {
		p: [
			[8, 45.6],
			[14, 46.4],
			[21, 45.8],
			[24, 44.2],
			[mE[0] - 2.4, mE[1] + 10],
			...cp
		],
		c: true,
		e: .6
	}];
	const fim = [];
	if (br > .1 && t < P) fim.push(...escorre(bx, by, s, ang, pou > .5 ? 46.6 : WY, t, 9));
	if (t > 3.35) {
		const u = de(t, P, 3.9);
		const at2 = noBalde(28.6, 46.4 - .5 * s, s, 0);
		for (const [a, k] of [
			[-.9, 0],
			[-.45, 1],
			[.2, 2],
			[.7, 3],
			[.97, 4]
		]) {
			const p0 = at2(a, .98);
			const p1 = at2(a * .94, mix(.98, -.12 * Math.sqrt(1 - a * a * .9), u));
			fim.push({
				p: [
					p0,
					[(p0[0] + p1[0]) / 2 + .25 * Math.sin(t * 17 + k), (p0[1] + p1[1]) / 2],
					p1
				],
				c: true,
				e: .55,
				t: 3
			});
		}
		const w = de(t, 3.6, 4.3);
		if (w > 0) {
			const f = [
				[24, 46.4],
				[28, 45.4],
				[34, 45.8],
				[mix(33, 37.6, w), 46],
				[mix(32, 36, w), 47],
				[28, 47],
				[24, 47]
			];
			fim.push({
				f,
				k: 0
			}, {
				f,
				k: .2,
				t: 1
			}, {
				p: [...f, f[0]],
				c: true,
				fino: true,
				t: 3
			});
			if (w > .8) for (const x of [35.6, 33.4]) fim.push({
				p: [
					[x, 47],
					[x + .2, 50 + .3 * Math.sin(t * 19)],
					[x, 53.8]
				],
				c: true,
				fino: x < 35,
				e: .5,
				t: 3
			});
		}
		for (let k = 0; k < 10; k++) {
			const v = (t * 2.2 + hash(k, 41)) % 1;
			const l = k % 2 ? 1 : -1;
			const a = (q2) => [28.6 + l * (.42 * s + 3.4 * hash(k, 42) * q2), 38.705 - 6 * q2 * (1 - q2) + 6 * q2 * q2];
			if (t < 4.1) fim.push({
				p: [a(Math.max(0, v - .12)), a(v)],
				fino: true,
				t: 3
			});
		}
	}
	g.push({ i: ondas3(WX, WY, t, E, .5 * s) }, {
		i: [
			...el,
			...corda,
			...b,
			...dedos(mE, 60, h),
			...dedos(mD, 60, h)
		],
		ferve: 2
	}, { i: [...ondas3(46, WY, t, 2.72, .5 * s), ...fim] }, { i: graosNoAr(t, 70, -9, 20) });
	return {
		g,
		dia: .3,
		escuro: .05
	};
};
const DE_FORA = {
	0: {
		saia: .22,
		listras: 3,
		cabelo: "pano",
		cheio: .68
	},
	3: {
		saia: .11,
		listras: 3,
		cabelo: "curto",
		cheio: .35
	},
	4: {
		saia: .13,
		listras: 1,
		cabelo: "curto",
		barba: true,
		cheio: .55
	}
};
const S4$1 = 18.6;
const P4$1 = .75;
const aFila$1 = (t) => {
	const u = t / P4$1;
	const uu = (v) => v + .055 * Math.sin(v * 2 * Math.PI);
	const cam = S4$1 * u - 57;
	const c = cidadeDia(t + 30, {
		p: [
			-3 + t * 1.1,
			3.4,
			75.5
		],
		yaw: -8,
		pitch: 7,
		f: 46
	}, {
		so: true,
		semFumaca: true,
		casa: () => [],
		ceu: nuvens(t + 20)
	}).cena;
	c.g.push({
		i: [],
		nev: [po(t, [
			{
				l: 170,
				v: [-4, .6],
				g: .33,
				s: 12,
				lisa: true,
				d: (x) => .12 + 1.1 * cl((x - 56) / 46)
			},
			{
				l: 140,
				v: [-8, 1],
				g: .34,
				s: 3,
				d: (x, y) => .34 + .95 * cl((x - 58) / 50) + .1 * cl((y - 30) / 12)
			},
			{
				l: 70,
				v: [-13, 1.4],
				g: .42,
				s: 6,
				d: (x) => .05 + 1.1 * cl((x - 76) / 36)
			}
		])]
	});
	const ch = [
		{
			f: [
				[-6, 46],
				[126, 46],
				[126, 64],
				[-6, 64]
			],
			k: 0
		},
		{
			f: [
				[-6, 46],
				[126, 46],
				[126, 64],
				[-6, 64]
			],
			k: .2,
			t: 5
		},
		{
			p: [[-6, 46], [126, 46]],
			fino: true,
			t: 5
		}
	];
	for (let k = 0; k < 46; k++) {
		const x = ((hash(k, 31) * 150 - cam) % 150 + 150) % 150 - 14;
		const y = 47.4 + 11 * hash(k, 32);
		ch.push({
			p: [[x, y], [x + 2 + 3 * hash(k, 33), y + .1]],
			fino: true,
			t: k % 3 ? 5 : 4
		});
	}
	const tr = [];
	const fr = [];
	const bs = [];
	const Y = 55;
	const k0 = Math.floor((cam - 12) / S4$1);
	for (let k = k0; k <= k0 + 8; k++) {
		const x = k * S4$1 - cam;
		if (x < -14 || x > 134) continue;
		const n = (k % 9 + 9) % 9;
		const h = ALTO4[n];
		const f = ((u - k + .5) % 2 + 2) % 2 - .5;
		const tem = f <= .5;
		const a = tem ? uu(f) : 1 - uu(f - 1) - 0;
		const d = tem ? a : 1 - (f - 0) + .055 * Math.sin((f - 1) * 2 * Math.PI) * -1;
		const lado = cl(d * 2, -1, 1);
		const s = 7.9;
		const bx = x + d * S4$1;
		const by = 36.4 + .9 * Math.cos(d * Math.PI) + (tem ? 0 : 2.6 * Math.cos(d * Math.PI));
		const at = noBalde(bx, by, s, tem ? 6 * Math.sin(d * 5) : 0);
		const v = tem ? mix(.66, .24, cl(d + .5)) : .3;
		const w = tem ? .97 : 1.05;
		const mE = at(-w, v);
		const mD = at(w, v);
		const pose = {
			...EM_PE,
			le: [-15 + 5 * lado, -4],
			ld: [15 + 5 * lado, 4],
			inc: 11 * lado,
			cab: 3 * lado
		};
		const fig = figura(x + 1.2 * lado, Y - .5 * (n % 2), h, pose, {
			...k > 8 || k < 0 ? DE_FORA[n] ?? FILA$1[n] : FILA$1[n],
			rosto: d < -.17 ? -1 : d > .17 ? 1 : 0,
			vento: -.1 * lado + .6 * sopro$2(t, x),
			pegaE: [
				mE[0],
				mE[1],
				1
			],
			pegaD: [
				mD[0],
				mD[1],
				-1
			]
		});
		ch.push(...sombraNoChao(x, Y - .5 * (n % 2), h * .6));
		(tem ? fr : tr).push(...fig);
		if (tem) {
			bs.push(...baldeM(bx, by, s, 6 * Math.sin(d * 5), {
				agua: 1,
				remendo: k === Math.round(u) && Math.abs(k * S4$1 + d * S4$1 - S4$1 * uu(u)) < 2,
				t
			}), ...dedos(mE, 78, h), ...dedos(mD, -78, h));
			if (Math.abs(d) > .34) for (let m = 0; m < 3; m++) {
				const z = (t * 2.4 + m * .37) % 1;
				bs.push({
					p: [[bx + (m - 1) * 2.4, by + .5 * s + z * z * 16], [bx + (m - 1) * 2.4, by + .5 * s + z * z * 16 + 1.2]],
					fino: true,
					t: 3
				});
			}
		}
	}
	c.g.push({
		i: ch,
		ferve: 0
	}, {
		i: tr,
		ferve: 2
	}, {
		i: fr,
		ferve: 2
	}, {
		i: bs,
		ferve: 2
	}, { i: graosNoAr(t, 70, -12, 3) });
	return {
		...c,
		dia: .5
	};
};
const aFilaVolta = (t) => {
	const c = cidadeDia(t + 90, {
		p: [
			-.9 - t * .5,
			3.4,
			75.5
		],
		yaw: -8,
		pitch: 7,
		f: 46
	}, {
		so: true,
		semFumaca: true,
		casa: (R) => casaDado3d(R, {
			dano: 1,
			claro: true
		}),
		ceu: nuvens(t + 60)
	}).cena;
	const ch = [
		{
			f: [
				[-6, 46],
				[126, 46],
				[126, 64],
				[-6, 64]
			],
			k: 0
		},
		{
			f: [
				[-6, 46],
				[126, 46],
				[126, 64],
				[-6, 64]
			],
			k: .3,
			t: 5
		},
		{
			p: [[-6, 46], [126, 46]],
			fino: true,
			t: 5
		}
	];
	const cam = -t * 3;
	for (let k = 0; k < 60; k++) {
		const x = ((hash(k, 31) * 150 - cam) % 150 + 150) % 150 - 14;
		const y = 47.4 + 11 * hash(k, 32);
		ch.push({
			p: [[x, y], [x + 1.4 + 3 * hash(k, 33), y + .1]],
			fino: true,
			t: k % 3 ? 5 : 1
		});
	}
	const ge = [];
	const V = 8.6;
	[
		6,
		8,
		4,
		3,
		0,
		5,
		1,
		7,
		2
	].forEach((n, j) => {
		const h = ALTO4[n];
		const x = 4 + j * 19.4 - V * t + 1.2 * Math.sin(j * 2.1);
		if (x < -16 || x > 136) return;
		const y = 55 - .6 * (j % 2);
		const pas = .36 * h;
		const fase = V * t / pas * (Math.PI / 2) + j * 1.9;
		ch.push(...sombraNoChao(x, y, h * .6));
		const b = comBalde(x, y, h, fase, -1, { ...FILA$1[n] }, {
			rem: n === 0,
			t: t + j,
			cab: 9 + 3 * (j % 3),
			vento: .12,
			corre: -.35
		});
		ge.push(...b);
		const inc = -.03 * h;
		for (let k = 0; k < 12; k++) {
			const a = hash(k, j + 70) - .5;
			const o = [x + inc + a * .2 * h, y - .785 * h + .24 * Math.abs(a) * .2 * h + .2 * Math.sin(fase * 2)];
			ge.push({
				dot: [
					o[0],
					o[1],
					.22
				],
				t: 9
			});
		}
	});
	c.g.push({
		i: ch,
		ferve: 0
	}, {
		i: ge,
		ferve: 2
	});
	return {
		...c,
		dia: 1
	};
};
const CAM5 = [
	[
		2,
		30.4,
		1.9
	],
	[
		24,
		31,
		2.3
	],
	[
		50,
		31.8,
		2.9
	],
	[
		78,
		33.2,
		3.8
	],
	[
		97,
		36.4,
		5.2
	],
	[
		88,
		41,
		7.4
	],
	[
		62,
		43.6,
		9
	],
	[
		36,
		46,
		10.8
	],
	[
		26,
		50.6,
		13.6
	],
	[
		44,
		56,
		17
	],
	[
		66,
		63,
		22
	],
	[
		80,
		78,
		31
	]
];
const em5 = (w) => {
	const n = CAM5.length - 1;
	const v = cl(w, 0, n - 1e-4);
	const k = Math.floor(v);
	const f = v - k;
	const P = (m) => CAM5[cl(m, 0, n)];
	const c = (j) => .5 * (2 * P(k)[j] + (P(k + 1)[j] - P(k - 1)[j]) * f + (2 * P(k - 1)[j] - 5 * P(k)[j] + 4 * P(k + 1)[j] - P(k + 2)[j]) * f * f + (3 * P(k)[j] - P(k - 1)[j] - 3 * P(k + 1)[j] + P(k + 2)[j]) * f ** 3);
	return [
		c(0),
		c(1),
		c(2)
	];
};
const AND5 = (() => {
	const o = [0];
	let p = em5(0);
	for (let k = 1; k <= 440; k++) {
		const q = em5(k / 40);
		o.push(o[k - 1] + Math.hypot(q[0] - p[0], (q[1] - p[1]) * 1.5) / q[2]);
		p = q;
	}
	return o;
})();
const lugar5 = (s, d = 0) => {
	let k = 0;
	while (k < 439 && AND5[k + 1] < s) k++;
	const [x, y, h] = em5((k + cl((s - AND5[k]) / (AND5[k + 1] - AND5[k] || 1))) / 40);
	return [
		x + d * h * .3,
		y + d * h * .12,
		h
	];
};
const FRENTE5 = AND5[322];
const vem = (x, y, h, fase, r, corre, l, o) => {
	const a = andando(fase, 1, corre);
	const f = .34;
	const p = {
		le: [-4 + a.le[0] * f, a.le[1] * f],
		ld: [4 + a.ld[0] * f, a.ld[1] * f],
		be: [-22, -12 - 24 * corre],
		bd: [22, 12 + 24 * corre],
		inc: 2 * Math.sin(fase) - 3 * l,
		cab: 0
	};
	const yy = y - .02 * h * Math.abs(Math.sin(fase));
	const bal = Math.sin(fase * 2) * (1 + 1.6 * corre);
	const m = [x + l * .2 * h + .006 * h * bal, yy - (.44 + .012 * Math.cos(fase * 2)) * h];
	const s = .235 * h;
	const ang = 4 * bal;
	const b = [m[0] - Math.sin(ang * Math.PI / 180) * 1.12 * s, m[1] + 1.12 * s];
	return [
		...figura(x, yy, h, p, {
			...r,
			rosto: h > 6 ? 0 : void 0,
			vento: .2 * Math.sin(o.t * 5 + x),
			pasmo: h > 14 ? .35 * corre : 0,
			...l > 0 ? { pegaD: [
				m[0],
				m[1],
				1
			] } : { pegaE: [
				m[0],
				m[1],
				-1
			] }
		}),
		...h > 5 ? baldeM(b[0], b[1], s, ang, {
			agua: 1,
			alca: 1,
			remendo: o.rem,
			t: o.t
		}) : [{
			f: roda(b[0], b[1], .42 * s, 6),
			k: .9
		}],
		...h > 13 ? dedos(m, 0, h) : []
	];
};
const aSubidaDosBaldes = (t) => {
	const g = [];
	const R = new Risco({
		p: [
			0,
			24,
			0
		],
		yaw: 0,
		pitch: -13,
		f: 100
	});
	R.dia = true;
	const ce = [...nuvens(t + 12)];
	const lo = [];
	for (const [y0, k, tm, sd] of [[
		3.4,
		.1,
		4,
		1
	], [
		7,
		.16,
		5,
		2
	]]) {
		const p = Array.from({ length: 30 }, (_, m) => [-8 + m * 4.7, y0 + 2.2 * Math.sin(m * .7 + sd * 2) + 1.3 * Math.sin(m * 1.7 + sd)]);
		lo.push({
			f: [
				...p,
				[130, 40],
				[-8, 40]
			],
			k: 0
		}, {
			f: [
				...p,
				[130, 40],
				[-8, 40]
			],
			k,
			t: tm
		}, {
			p,
			c: true,
			fino: true,
			t: tm === 4 ? 5 : 1
		});
	}
	const q = rnd(515);
	for (let z = 92; z < 270; z += 7.5 + (z - 92) * .035) for (let x = -.62 * z; x < .62 * z; x += 7 + 5 * q()) {
		if (Math.abs(x - (4 + (z - 92) * .1)) < 4) continue;
		const w = 5 + 3 * q();
		const h = 3 + 6.5 * q() ** 2;
		const d = 5 + 2 * q();
		const i = R.caixa(x, 0, z, x + w, h, z + d, { fr: .12 });
		for (let k = 0; k < 3; k++) {
			const a = x + w * (.2 + .28 * k);
			const y = h * .55;
			i.push(...R.f([
				[
					a,
					y - .5,
					z
				],
				[
					a,
					y + .6,
					z
				],
				[
					a + .8,
					y + .6,
					z
				],
				[
					a + .8,
					y - .5,
					z
				]
			], 0));
		}
		R.bota(z - .01 * x, noTom(i, z > 190 ? 4 : z > 125 ? 5 : 1), true);
	}
	R.o.sort((a, b) => b.d - a.d);
	const ci = [
		...R.f([
			[
				-220,
				0,
				84
			],
			[
				220,
				0,
				84
			],
			[
				220,
				0,
				300
			],
			[
				-220,
				0,
				300
			]
		], 0),
		...R.f([
			[
				-220,
				0,
				84
			],
			[
				220,
				0,
				84
			],
			[
				220,
				0,
				300
			],
			[
				-220,
				0,
				300
			]
		], .14, 4),
		...R.o.flatMap((o) => o.i)
	];
	g.push({
		i: ce,
		ferve: 3,
		t: 0
	}, {
		i: lo,
		ferve: 0
	}, {
		i: ci,
		ferve: 0
	});
	const baixa = (y) => cl((y - 5) / 8) * cl((38 - y) / 7);
	g.push({
		i: [],
		nev: [po(t, [
			{
				l: 120,
				v: [2.4, .3],
				g: .36,
				s: 1,
				a: 3.2,
				d: (_x, y) => .6 * baixa(y)
			},
			{
				l: 170,
				v: [1, .2],
				g: .3,
				s: 12,
				a: 3,
				lisa: true,
				d: (_x, y) => .4 * baixa(y)
			},
			{
				l: 62,
				v: [4.4, .4],
				g: .46,
				s: 4,
				a: 3,
				d: (_x, y) => .4 * baixa(y) * cl((y - 9) / 9)
			}
		])]
	});
	const en = [];
	const bo = Array.from({ length: 28 }, (_, k) => {
		const x = -8 + k * 5.1;
		return [x, 29.2 + .7 * Math.sin(k * .55 + 1) + 9e-4 * (x - 60) ** 2 * (x > 60 ? 1 : .1) + .4 * Math.sin(k * 2.3)];
	});
	const fe = [
		...bo,
		[132, 66],
		[-8, 66]
	];
	en.push({
		f: fe,
		k: 0
	}, {
		f: fe,
		k: .17,
		t: 5
	}, {
		p: bo,
		c: true,
		e: .45,
		t: 1
	});
	const lados = [[], []];
	for (let k = 0; k <= 108; k++) {
		const [x, y, e] = em5(k / 10);
		const [x2, y2] = em5(k / 10 + .05);
		const dx = x2 - x;
		const dy = (y2 - y) * 2.4;
		const n = Math.hypot(dx, dy) || 1;
		const l = .36 * e;
		lados[0].push([x - dy / n * l, y + dx / n * l / 2.4]);
		lados[1].push([x + dy / n * l, y - dx / n * l / 2.4]);
	}
	for (let k = 0; k < 108; k++) en.push({
		f: [
			lados[0][k],
			lados[0][k + 1],
			lados[1][k + 1],
			lados[1][k]
		],
		k: .4,
		t: 0,
		v: true
	});
	for (const [y0, a] of [
		[38, 1],
		[47, 1.8],
		[54, 2.6]
	]) en.push({
		p: Array.from({ length: 28 }, (_, k) => [-8 + k * 5.1, y0 + a * Math.sin(k * .42 + y0) + .4 * Math.sin(k * 1.9)]).filter((_, k) => k % 9 < 6),
		fino: true,
		c: true,
		t: 4
	});
	const q2 = rnd(92);
	for (let k = 0; k < 90; k++) {
		const u = q2();
		const y = 36 + 24 * u;
		const x = -6 + 132 * q2();
		const l = .6 + 2.6 * u;
		if (k % 3) en.push({
			p: [
				[x - l * .5, y - l * .7],
				[x, y],
				[x + l * .2, y - l]
			],
			fino: true,
			t: u > .5 ? 1 : 5
		}, {
			p: [[x, y], [x + l * .7, y - l * .6]],
			fino: true,
			t: 5
		});
		else {
			const f = [
				[x - l, y],
				[x - l * .7, y - l * .7],
				[x + l * .3, y - l * .85],
				[x + l, y]
			];
			en.push({
				f,
				k: 0
			}, {
				f,
				k: .4,
				t: 5
			}, {
				p: f,
				fino: true,
				t: 1
			});
		}
	}
	g.push({
		i: en,
		ferve: 0
	});
	const ge = [];
	for (let k = 0; k < 54; k++) {
		const at0 = 2.2 + .17 * k;
		const cor = k < 8 ? de(t, at0, at0 + .4) : 0;
		const ex = k < 8 ? Math.max(0, t - at0 - .15) : 0;
		const w = FRENTE5 - k * .66 - .3 * hash(k, 50) + t * .42 + 1.05 * ex;
		if (w < .2 || w > AND5[438]) continue;
		const d = (hash(k, 51) - .5) * .9 + (k < 8 ? [
			1.6,
			-2.1,
			.4,
			1.9,
			-1.2,
			.8,
			-1,
			.5
		][k] * cl(ex) : 0);
		const [x, y, h0] = lugar5(w, d);
		const h = h0 * (.95 + .1 * hash(k, 52));
		const n = (k * 4 + 1) % 9;
		const r = k === 1 ? DA_MANTA : k === 2 ? DA_TRANCA : n === 0 || n === 4 ? FILA$1[n + 1] : FILA$1[n];
		const i = vem(x, y, h, t * 4.6 + ex * 6 + k * 2.3, r, cor, k % 2 ? 1 : -1, {
			rem: k === 2,
			t
		});
		ge.push({
			z: -y,
			i: h < 10 ? noTom(i, h < 5 ? 5 : 1) : [{
				f: roda(x, y, .17 * h, 12, .03 * h),
				k: .6,
				x: true
			}, ...i]
		});
	}
	ge.sort((a, b) => b.z - a.z);
	g.push({
		i: ge.flatMap((v) => v.i),
		ferve: 2
	});
	g.push({
		i: [],
		nev: [po(t, [{
			l: 150,
			v: [9, 2.4],
			g: .46,
			s: 9,
			d: (x, y) => .3 * cl((Math.abs(x - 60) - 34) / 26) * cl((y - 34) / 8)
		}])]
	}, { i: graosNoAr(t, 60, 6, 8) });
	return {
		g,
		dia: mix(.45, .85, de(t, 0, 3.6)),
		escuro: 0
	};
};
const LEX = Object.fromEntries([
	{
		"id": "n0",
		"pt": "zero",
		"en": "zero",
		"fam": "numero",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "",
			"s": 0,
			"p": [],
			"ring": [4],
			"big": [],
			"l": []
		},
		"uso": "puzzle"
	},
	{
		"id": "n1",
		"pt": "um",
		"en": "one",
		"fam": "numero",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "",
			"s": 0,
			"p": [4],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "puzzle"
	},
	{
		"id": "n2",
		"pt": "dois",
		"en": "two",
		"fam": "numero",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "",
			"s": 0,
			"p": [0, 8],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "puzzle"
	},
	{
		"id": "n3",
		"pt": "três",
		"en": "three",
		"fam": "numero",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				0,
				4,
				8
			],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "puzzle"
	},
	{
		"id": "n4",
		"pt": "quatro",
		"en": "four",
		"fam": "numero",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				0,
				2,
				6,
				8
			],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "puzzle"
	},
	{
		"id": "n5",
		"pt": "cinco",
		"en": "five",
		"fam": "numero",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				0,
				2,
				4,
				6,
				8
			],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "puzzle"
	},
	{
		"id": "todos",
		"pt": "todos",
		"en": "all",
		"fam": "numero",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				0,
				1,
				2,
				3,
				4,
				5,
				6,
				7,
				8
			],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "puzzle"
	},
	{
		"id": "mais",
		"pt": "mais",
		"en": "more",
		"fam": "numero",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				1,
				3,
				4,
				5,
				7
			],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "puzzle"
	},
	{
		"id": "menos",
		"pt": "menos",
		"en": "less",
		"fam": "numero",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				3,
				4,
				5
			],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "puzzle"
	},
	{
		"id": "conf",
		"pt": "confirmado",
		"en": "confirmed",
		"fam": "marca",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				3,
				4,
				5
			],
			"ring": [],
			"big": [4],
			"l": [[3, 5]]
		},
		"uso": "puzzle"
	},
	{
		"id": "boato",
		"pt": "boato",
		"en": "rumor",
		"fam": "marca",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				1,
				3,
				5
			],
			"ring": [],
			"big": [1],
			"l": [[3, 5]]
		},
		"uso": "puzzle"
	},
	{
		"id": "mem",
		"pt": "memória (marca)",
		"en": "was true, no longer",
		"fam": "marca",
		"cap": 5,
		"lote": 1,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				3,
				5,
				7
			],
			"ring": [],
			"big": [7],
			"l": [[3, 5]]
		},
		"uso": "puzzle"
	},
	{
		"id": "perg",
		"pt": "pergunta",
		"en": "question",
		"fam": "marca",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				0,
				2,
				3,
				5
			],
			"ring": [],
			"big": [0, 2],
			"l": [[3, 5]]
		},
		"uso": "puzzle"
	},
	{
		"id": "agente",
		"pt": "-dor (quem faz)",
		"en": "doer",
		"fam": "mod",
		"cap": 3,
		"lote": 1,
		"g": {
			"F": "",
			"s": 1,
			"p": [1],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "puzzle"
	},
	{
		"id": "resultado",
		"pt": "-do (o que foi feito)",
		"en": "done to",
		"fam": "mod",
		"cap": 3,
		"lote": 1,
		"g": {
			"F": "",
			"s": 1,
			"p": [6, 8],
			"ring": [],
			"big": [],
			"l": [[6, 8]]
		},
		"uso": "puzzle"
	},
	{
		"id": "oposto",
		"pt": "o contrário",
		"en": "opposite",
		"fam": "mod",
		"cap": 3,
		"lote": 1,
		"g": {
			"F": "",
			"s": 1,
			"p": [0, 3],
			"ring": [],
			"big": [],
			"l": [[0, 3]]
		},
		"uso": "puzzle"
	},
	{
		"id": "muitos",
		"pt": "muitos",
		"en": "many",
		"fam": "mod",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "",
			"s": 1,
			"p": [2, 5],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "puzzle"
	},
	{
		"id": "lugar",
		"pt": "lugar de",
		"en": "place of",
		"fam": "mod",
		"cap": 4,
		"lote": 1,
		"g": {
			"F": "",
			"s": 1,
			"p": [
				5,
				7,
				8
			],
			"ring": [],
			"big": [],
			"l": [[5, 8], [7, 8]]
		},
		"uso": "puzzle"
	},
	{
		"id": "acender",
		"pt": "acender",
		"en": "ignite",
		"fam": "verbo",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				1,
				6,
				8
			],
			"ring": [],
			"big": [],
			"l": [
				[1, 6],
				[1, 8],
				[6, 8]
			]
		},
		"uso": "puzzle"
	},
	{
		"id": "igual",
		"pt": "igual / pesar",
		"en": "equal / weigh",
		"fam": "verbo",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				0,
				2,
				6,
				8
			],
			"ring": [],
			"big": [],
			"l": [[0, 2], [6, 8]]
		},
		"uso": "puzzle"
	},
	{
		"id": "denovo",
		"pt": "de novo",
		"en": "again",
		"fam": "verbo",
		"cap": 2,
		"lote": 1,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				0,
				2,
				6,
				8
			],
			"ring": [],
			"big": [],
			"l": [
				[0, 2],
				[2, 6],
				[6, 8]
			]
		},
		"uso": "puzzle"
	},
	{
		"id": "trocar",
		"pt": "em vez de",
		"en": "instead of",
		"fam": "verbo",
		"cap": 3,
		"lote": 1,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				0,
				2,
				6,
				8
			],
			"ring": [],
			"big": [],
			"l": [[0, 8], [2, 6]]
		},
		"uso": "puzzle"
	},
	{
		"id": "seguir",
		"pt": "então / seguir",
		"en": "then / follow",
		"fam": "verbo",
		"cap": 5,
		"lote": 1,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				1,
				3,
				5,
				7
			],
			"ring": [],
			"big": [],
			"l": [
				[1, 5],
				[3, 5],
				[5, 7]
			]
		},
		"uso": "puzzle"
	},
	{
		"id": "atravessar",
		"pt": "atravessar / não",
		"en": "cross / not",
		"fam": "verbo",
		"cap": 6,
		"lote": 1,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				1,
				2,
				6,
				7
			],
			"ring": [],
			"big": [],
			"l": [[1, 7], [2, 6]]
		},
		"uso": "puzzle"
	},
	{
		"id": "ver",
		"pt": "ver",
		"en": "see",
		"fam": "verbo",
		"cap": 3,
		"lote": 1,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				1,
				3,
				4,
				5,
				7
			],
			"ring": [],
			"big": [],
			"l": [
				[1, 3],
				[1, 5],
				[3, 7],
				[5, 7]
			]
		},
		"uso": "puzzle"
	},
	{
		"id": "dizer",
		"pt": "dizer",
		"en": "say",
		"fam": "verbo",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				2,
				4,
				5,
				8
			],
			"ring": [],
			"big": [],
			"l": [
				[2, 4],
				[4, 5],
				[4, 8]
			]
		},
		"uso": "puzzle"
	},
	{
		"id": "escrever",
		"pt": "escrever",
		"en": "write",
		"fam": "verbo",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				2,
				3,
				6
			],
			"ring": [],
			"big": [],
			"l": [[2, 6]]
		},
		"uso": "puzzle"
	},
	{
		"id": "ir",
		"pt": "ir",
		"en": "go",
		"fam": "verbo",
		"cap": 5,
		"lote": 1,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				1,
				3,
				5,
				7
			],
			"ring": [],
			"big": [],
			"l": [
				[1, 3],
				[1, 5],
				[1, 7]
			]
		},
		"uso": "puzzle"
	},
	{
		"id": "vir",
		"pt": "vir",
		"en": "come",
		"fam": "verbo",
		"cap": 5,
		"lote": 1,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				1,
				3,
				5,
				7
			],
			"ring": [],
			"big": [],
			"l": [
				[1, 7],
				[3, 7],
				[5, 7]
			]
		},
		"uso": "puzzle"
	},
	{
		"id": "pegar",
		"pt": "pegar",
		"en": "take",
		"fam": "verbo",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				0,
				2,
				7
			],
			"ring": [],
			"big": [],
			"l": [[0, 7], [2, 7]]
		},
		"uso": "puzzle"
	},
	{
		"id": "colocar",
		"pt": "colocar",
		"en": "place",
		"fam": "verbo",
		"cap": 2,
		"lote": 1,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				3,
				4,
				5,
				7
			],
			"ring": [],
			"big": [],
			"l": [[3, 5], [4, 7]]
		},
		"uso": "puzzle"
	},
	{
		"id": "abrir",
		"pt": "abrir",
		"en": "open",
		"fam": "verbo",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				0,
				2,
				6,
				8
			],
			"ring": [],
			"big": [],
			"l": [[0, 6], [2, 8]]
		},
		"uso": "puzzle"
	},
	{
		"id": "fechar",
		"pt": "fechar",
		"en": "close",
		"fam": "verbo",
		"cap": 6,
		"lote": 1,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				1,
				2,
				7,
				8
			],
			"ring": [],
			"big": [],
			"l": [[1, 7], [2, 8]]
		},
		"uso": "puzzle"
	},
	{
		"id": "quebrar",
		"pt": "quebrar",
		"en": "break",
		"fam": "verbo",
		"cap": 6,
		"lote": 1,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				1,
				4,
				5,
				8
			],
			"ring": [],
			"big": [],
			"l": [
				[1, 4],
				[4, 5],
				[5, 8]
			]
		},
		"uso": "puzzle"
	},
	{
		"id": "prender",
		"pt": "prender",
		"en": "bind",
		"fam": "verbo",
		"cap": 7,
		"lote": 1,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				1,
				6,
				7
			],
			"ring": [],
			"big": [],
			"l": [[1, 7], [6, 7]]
		},
		"uso": "historia"
	},
	{
		"id": "dar",
		"pt": "dar",
		"en": "give",
		"fam": "verbo",
		"cap": 4,
		"lote": 1,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				3,
				5,
				8
			],
			"ring": [],
			"big": [],
			"l": [[3, 5], [5, 8]]
		},
		"uso": "puzzle"
	},
	{
		"id": "contar",
		"pt": "contar",
		"en": "count",
		"fam": "verbo",
		"cap": 2,
		"lote": 1,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				0,
				1,
				5,
				6,
				7
			],
			"ring": [],
			"big": [],
			"l": [[0, 6], [1, 7]]
		},
		"uso": "puzzle"
	},
	{
		"id": "julgar",
		"pt": "julgar",
		"en": "judge",
		"fam": "verbo",
		"cap": 2,
		"lote": 1,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				1,
				3,
				5,
				7
			],
			"ring": [],
			"big": [],
			"l": [[1, 7], [3, 5]]
		},
		"uso": "historia"
	},
	{
		"id": "querer",
		"pt": "querer",
		"en": "want",
		"fam": "verbo",
		"cap": 7,
		"lote": 1,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				4,
				5,
				6
			],
			"ring": [],
			"big": [],
			"l": [[4, 5], [4, 6]]
		},
		"uso": "historia"
	},
	{
		"id": "ler",
		"pt": "ler",
		"en": "read",
		"fam": "verbo",
		"cap": 1,
		"lote": 1,
		"c": ["escrever", "oposto"],
		"uso": "puzzle"
	},
	{
		"id": "saber",
		"pt": "saber",
		"en": "know",
		"fam": "verbo",
		"cap": 3,
		"lote": 1,
		"c": ["ver", "conf"],
		"uso": "historia"
	},
	{
		"id": "lembrar",
		"pt": "lembrar",
		"en": "remember",
		"fam": "verbo",
		"cap": 5,
		"lote": 1,
		"c": ["ver", "mem"],
		"uso": "historia"
	},
	{
		"id": "esquecer",
		"pt": "esquecer",
		"en": "forget",
		"fam": "verbo",
		"cap": 5,
		"lote": 1,
		"c": ["lembrar", "oposto"],
		"uso": "historia"
	},
	{
		"id": "mentir",
		"pt": "mentir",
		"en": "lie",
		"fam": "verbo",
		"cap": 1,
		"lote": 1,
		"c": ["dizer", "boato"],
		"uso": "historia"
	},
	{
		"id": "escolher",
		"pt": "escolher",
		"en": "choose",
		"fam": "verbo",
		"cap": 4,
		"lote": 1,
		"c": ["pegar", "trocar"],
		"uso": "puzzle"
	},
	{
		"id": "libertar",
		"pt": "libertar",
		"en": "free",
		"fam": "verbo",
		"cap": 7,
		"lote": 1,
		"c": ["prender", "oposto"],
		"uso": "historia"
	},
	{
		"id": "absolver",
		"pt": "absolver",
		"en": "absolve",
		"fam": "verbo",
		"cap": 7,
		"lote": 1,
		"c": ["julgar", "oposto"],
		"uso": "historia"
	},
	{
		"id": "condenar",
		"pt": "condenar",
		"en": "condemn",
		"fam": "verbo",
		"cap": 7,
		"lote": 1,
		"c": ["julgar", "prender"],
		"uso": "historia"
	},
	{
		"id": "brasa",
		"pt": "braseiro",
		"en": "brazier",
		"fam": "coisa",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "full",
			"s": 0,
			"p": [
				3,
				5,
				7
			],
			"ring": [],
			"big": [],
			"l": [[3, 7], [5, 7]]
		},
		"uso": "puzzle"
	},
	{
		"id": "porta",
		"pt": "porta",
		"en": "door",
		"fam": "coisa",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "full",
			"s": 0,
			"p": [
				1,
				3,
				5,
				6,
				8
			],
			"ring": [],
			"big": [],
			"l": [
				[1, 3],
				[1, 5],
				[3, 6],
				[5, 8]
			]
		},
		"uso": "puzzle"
	},
	{
		"id": "chao",
		"pt": "chão",
		"en": "floor",
		"fam": "coisa",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "full",
			"s": 0,
			"p": [6, 8],
			"ring": [],
			"big": [],
			"l": [[6, 8]]
		},
		"uso": "puzzle"
	},
	{
		"id": "placa",
		"pt": "placa",
		"en": "plate",
		"fam": "coisa",
		"cap": 2,
		"lote": 1,
		"g": {
			"F": "full",
			"s": 0,
			"p": [
				4,
				6,
				8
			],
			"ring": [],
			"big": [],
			"l": [[6, 8]]
		},
		"uso": "puzzle"
	},
	{
		"id": "dado",
		"pt": "dado",
		"en": "die",
		"fam": "coisa",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "full",
			"s": 0,
			"p": [
				0,
				2,
				4,
				6,
				8
			],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "puzzle"
	},
	{
		"id": "giz",
		"pt": "giz",
		"en": "chalk",
		"fam": "coisa",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "full",
			"s": 0,
			"p": [2, 6],
			"ring": [],
			"big": [],
			"l": [[2, 6]]
		},
		"uso": "puzzle"
	},
	{
		"id": "parede",
		"pt": "parede",
		"en": "wall",
		"fam": "coisa",
		"cap": 2,
		"lote": 1,
		"g": {
			"F": "full",
			"s": 0,
			"p": [1, 7],
			"ring": [],
			"big": [],
			"l": [[1, 7]]
		},
		"uso": "puzzle"
	},
	{
		"id": "pedra",
		"pt": "pedra",
		"en": "stone",
		"fam": "coisa",
		"cap": 2,
		"lote": 1,
		"g": {
			"F": "full",
			"s": 0,
			"p": [
				3,
				5,
				7
			],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "puzzle"
	},
	{
		"id": "fogo",
		"pt": "fogo",
		"en": "fire",
		"fam": "coisa",
		"cap": 5,
		"lote": 1,
		"g": {
			"F": "full",
			"s": 0,
			"p": [
				1,
				6,
				8
			],
			"ring": [],
			"big": [],
			"l": [
				[1, 6],
				[1, 8],
				[6, 8]
			]
		},
		"uso": "puzzle"
	},
	{
		"id": "luz",
		"pt": "luz",
		"en": "light",
		"fam": "coisa",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "full",
			"s": 0,
			"p": [
				1,
				3,
				5,
				7
			],
			"ring": [4],
			"big": [],
			"l": []
		},
		"uso": "puzzle"
	},
	{
		"id": "livro",
		"pt": "livro",
		"en": "book",
		"fam": "coisa",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "full",
			"s": 0,
			"p": [
				0,
				1,
				2,
				6,
				7,
				8
			],
			"ring": [],
			"big": [],
			"l": [
				[0, 6],
				[1, 7],
				[2, 8]
			]
		},
		"uso": "puzzle"
	},
	{
		"id": "mesa",
		"pt": "mesa",
		"en": "table",
		"fam": "coisa",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "full",
			"s": 0,
			"p": [
				0,
				2,
				6,
				8
			],
			"ring": [],
			"big": [],
			"l": [
				[0, 2],
				[0, 6],
				[2, 8]
			]
		},
		"uso": "puzzle"
	},
	{
		"id": "espelho",
		"pt": "espelho",
		"en": "mirror",
		"fam": "coisa",
		"cap": 4,
		"lote": 1,
		"g": {
			"F": "full",
			"s": 0,
			"p": [
				1,
				2,
				7
			],
			"ring": [],
			"big": [],
			"l": [[1, 7]]
		},
		"uso": "puzzle"
	},
	{
		"id": "chave",
		"pt": "chave",
		"en": "key",
		"fam": "coisa",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "full",
			"s": 0,
			"p": [
				4,
				7,
				8
			],
			"ring": [1],
			"big": [],
			"l": [
				[1, 4],
				[4, 7],
				[7, 8]
			]
		},
		"uso": "puzzle"
	},
	{
		"id": "altar",
		"pt": "altar",
		"en": "altar",
		"fam": "coisa",
		"cap": 4,
		"lote": 1,
		"g": {
			"F": "full",
			"s": 0,
			"p": [
				3,
				4,
				5,
				7
			],
			"ring": [],
			"big": [],
			"l": [[3, 5], [4, 7]]
		},
		"uso": "puzzle"
	},
	{
		"id": "agua",
		"pt": "água",
		"en": "water",
		"fam": "coisa",
		"cap": 6,
		"lote": 1,
		"g": {
			"F": "full",
			"s": 0,
			"p": [
				0,
				2,
				3,
				4,
				5
			],
			"ring": [],
			"big": [],
			"l": [
				[0, 3],
				[0, 4],
				[2, 4],
				[2, 5]
			]
		},
		"uso": "puzzle"
	},
	{
		"id": "poco",
		"pt": "poço",
		"en": "well",
		"fam": "coisa",
		"cap": 6,
		"lote": 1,
		"g": {
			"F": "full",
			"s": 0,
			"p": [
				0,
				2,
				6,
				8
			],
			"ring": [4],
			"big": [],
			"l": []
		},
		"uso": "puzzle"
	},
	{
		"id": "caminho",
		"pt": "caminho",
		"en": "path",
		"fam": "coisa",
		"cap": 5,
		"lote": 1,
		"g": {
			"F": "full",
			"s": 0,
			"p": [
				1,
				6,
				8
			],
			"ring": [],
			"big": [],
			"l": [[1, 6], [1, 8]]
		},
		"uso": "puzzle"
	},
	{
		"id": "trilho",
		"pt": "trilho",
		"en": "rail",
		"fam": "coisa",
		"cap": 5,
		"lote": 1,
		"g": {
			"F": "full",
			"s": 0,
			"p": [
				0,
				2,
				3,
				5,
				6,
				8
			],
			"ring": [],
			"big": [],
			"l": [
				[0, 6],
				[2, 8],
				[3, 5]
			]
		},
		"uso": "puzzle"
	},
	{
		"id": "ponte",
		"pt": "ponte",
		"en": "bridge",
		"fam": "coisa",
		"cap": 5,
		"lote": 1,
		"g": {
			"F": "full",
			"s": 0,
			"p": [
				3,
				5,
				6,
				8
			],
			"ring": [],
			"big": [],
			"l": [
				[3, 5],
				[3, 6],
				[5, 8]
			]
		},
		"uso": "puzzle"
	},
	{
		"id": "sala",
		"pt": "sala",
		"en": "room",
		"fam": "coisa",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "full",
			"s": 0,
			"p": [
				0,
				2,
				6,
				8
			],
			"ring": [],
			"big": [],
			"l": [
				[0, 2],
				[0, 6],
				[2, 8],
				[6, 8]
			]
		},
		"uso": "puzzle"
	},
	{
		"id": "sino",
		"pt": "sino",
		"en": "bell",
		"fam": "coisa",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "full",
			"s": 0,
			"p": [
				1,
				4,
				6,
				8
			],
			"ring": [],
			"big": [],
			"l": [
				[1, 4],
				[4, 6],
				[4, 8],
				[6, 8]
			]
		},
		"uso": "puzzle"
	},
	{
		"id": "voce",
		"pt": "você",
		"en": "you",
		"fam": "ser",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "U",
			"s": 0,
			"p": [4],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "puzzle"
	},
	{
		"id": "alguem",
		"pt": "alguém",
		"en": "someone",
		"fam": "ser",
		"cap": 3,
		"lote": 1,
		"g": {
			"F": "U",
			"s": 0,
			"p": [1],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "historia"
	},
	{
		"id": "contaveis",
		"pt": "os Contáveis",
		"en": "the Countables",
		"fam": "ser",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "U",
			"s": 0,
			"p": [
				3,
				4,
				5
			],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "historia"
	},
	{
		"id": "eco",
		"pt": "eco",
		"en": "echo",
		"fam": "ser",
		"cap": 3,
		"lote": 1,
		"g": {
			"F": "U",
			"s": 0,
			"p": [],
			"ring": [4],
			"big": [],
			"l": []
		},
		"uso": "historia"
	},
	{
		"id": "escrivao",
		"pt": "o Escrivão",
		"en": "the Scribe",
		"fam": "ser",
		"cap": 1,
		"lote": 1,
		"c": ["escrever", "agente"],
		"uso": "historia"
	},
	{
		"id": "juiz",
		"pt": "juiz",
		"en": "judge",
		"fam": "ser",
		"cap": 7,
		"lote": 1,
		"c": ["julgar", "agente"],
		"uso": "historia"
	},
	{
		"id": "condenado",
		"pt": "condenado",
		"en": "condemned",
		"fam": "ser",
		"cap": 6,
		"lote": 1,
		"c": ["condenar", "resultado"],
		"uso": "historia"
	},
	{
		"id": "boatodado",
		"pt": "o Boato (o dado)",
		"en": "the Rumor (the die)",
		"fam": "ser",
		"cap": 1,
		"lote": 1,
		"c": ["dado", "boato"],
		"uso": "puzzle"
	},
	{
		"id": "ninguem",
		"pt": "ninguém",
		"en": "no one",
		"fam": "ser",
		"cap": 3,
		"lote": 1,
		"c": ["alguem", "n0"],
		"uso": "historia"
	},
	{
		"id": "verdade",
		"pt": "verdade",
		"en": "truth",
		"fam": "conceito",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "N",
			"s": 0,
			"p": [
				3,
				4,
				5
			],
			"ring": [],
			"big": [4],
			"l": [[3, 5]]
		},
		"uso": "historia"
	},
	{
		"id": "mentira",
		"pt": "mentira",
		"en": "falsehood",
		"fam": "conceito",
		"cap": 3,
		"lote": 1,
		"g": {
			"F": "N",
			"s": 0,
			"p": [
				1,
				3,
				5
			],
			"ring": [],
			"big": [1],
			"l": [[3, 5]]
		},
		"uso": "historia"
	},
	{
		"id": "duvida",
		"pt": "dúvida",
		"en": "doubt",
		"fam": "conceito",
		"cap": 3,
		"lote": 1,
		"g": {
			"F": "N",
			"s": 0,
			"p": [
				0,
				2,
				3,
				5
			],
			"ring": [],
			"big": [0, 2],
			"l": [[3, 5]]
		},
		"uso": "historia"
	},
	{
		"id": "memoria",
		"pt": "memória",
		"en": "memory",
		"fam": "conceito",
		"cap": 5,
		"lote": 1,
		"g": {
			"F": "N",
			"s": 0,
			"p": [
				3,
				5,
				7
			],
			"ring": [],
			"big": [7],
			"l": [[3, 5]]
		},
		"uso": "historia"
	},
	{
		"id": "acaso",
		"pt": "acaso",
		"en": "chance",
		"fam": "conceito",
		"cap": 3,
		"lote": 1,
		"g": {
			"F": "N",
			"s": 0,
			"p": [
				0,
				5,
				7
			],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "historia"
	},
	{
		"id": "ordem",
		"pt": "ordem",
		"en": "order",
		"fam": "conceito",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "N",
			"s": 0,
			"p": [
				0,
				1,
				2
			],
			"ring": [],
			"big": [],
			"l": [[0, 2]]
		},
		"uso": "puzzle"
	},
	{
		"id": "escolha",
		"pt": "escolha",
		"en": "choice",
		"fam": "conceito",
		"cap": 4,
		"lote": 1,
		"g": {
			"F": "N",
			"s": 0,
			"p": [
				0,
				2,
				7
			],
			"ring": [],
			"big": [],
			"l": [[0, 7], [2, 7]]
		},
		"uso": "puzzle"
	},
	{
		"id": "tempo",
		"pt": "tempo",
		"en": "time",
		"fam": "conceito",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "N",
			"s": 0,
			"p": [
				0,
				2,
				6,
				8
			],
			"ring": [],
			"big": [],
			"l": [
				[0, 2],
				[0, 8],
				[2, 6],
				[6, 8]
			]
		},
		"uso": "puzzle"
	},
	{
		"id": "nome",
		"pt": "nome",
		"en": "name",
		"fam": "conceito",
		"cap": 2,
		"lote": 1,
		"g": {
			"F": "N",
			"s": 0,
			"p": [
				3,
				4,
				5,
				7
			],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "historia"
	},
	{
		"id": "crime",
		"pt": "crime",
		"en": "crime",
		"fam": "conceito",
		"cap": 2,
		"lote": 1,
		"g": {
			"F": "N",
			"s": 0,
			"p": [
				0,
				4,
				8
			],
			"ring": [],
			"big": [],
			"l": [[0, 4], [4, 8]]
		},
		"uso": "historia"
	},
	{
		"id": "sentenca",
		"pt": "sentença",
		"en": "sentence",
		"fam": "conceito",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "N",
			"s": 0,
			"p": [
				0,
				2,
				3,
				5,
				6,
				8
			],
			"ring": [],
			"big": [],
			"l": [
				[0, 2],
				[3, 5],
				[6, 8]
			]
		},
		"uso": "historia"
	},
	{
		"id": "pena",
		"pt": "pena",
		"en": "penalty",
		"fam": "conceito",
		"cap": 2,
		"lote": 1,
		"g": {
			"F": "N",
			"s": 0,
			"p": [
				0,
				6,
				8
			],
			"ring": [],
			"big": [],
			"l": [[0, 6], [6, 8]]
		},
		"uso": "historia"
	},
	{
		"id": "medo",
		"pt": "medo",
		"en": "fear",
		"fam": "conceito",
		"cap": 4,
		"lote": 1,
		"g": {
			"F": "N",
			"s": 0,
			"p": [
				1,
				3,
				5,
				7
			],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "historia"
	},
	{
		"id": "liberdade",
		"pt": "liberdade",
		"en": "freedom",
		"fam": "conceito",
		"cap": 7,
		"lote": 1,
		"g": {
			"F": "N",
			"s": 0,
			"p": [
				1,
				6,
				8
			],
			"ring": [],
			"big": [],
			"l": [[1, 6], [1, 8]]
		},
		"uso": "historia"
	},
	{
		"id": "vida",
		"pt": "vida",
		"en": "life",
		"fam": "conceito",
		"cap": 6,
		"lote": 1,
		"g": {
			"F": "N",
			"s": 0,
			"p": [
				3,
				4,
				5,
				7
			],
			"ring": [],
			"big": [],
			"l": [
				[3, 4],
				[4, 5],
				[4, 7]
			]
		},
		"uso": "historia"
	},
	{
		"id": "morte",
		"pt": "morte",
		"en": "death",
		"fam": "conceito",
		"cap": 6,
		"lote": 1,
		"g": {
			"F": "N",
			"s": 0,
			"p": [
				1,
				3,
				5,
				7
			],
			"ring": [],
			"big": [],
			"l": [[1, 7], [3, 5]]
		},
		"uso": "historia"
	},
	{
		"id": "lei",
		"pt": "lei",
		"en": "law",
		"fam": "conceito",
		"cap": 7,
		"lote": 1,
		"g": {
			"F": "N",
			"s": 0,
			"p": [
				0,
				2,
				3,
				5,
				6,
				8
			],
			"ring": [],
			"big": [],
			"l": [[0, 6], [2, 8]]
		},
		"uso": "historia"
	},
	{
		"id": "culpa",
		"pt": "culpa",
		"en": "guilt",
		"fam": "conceito",
		"cap": 7,
		"lote": 1,
		"g": {
			"F": "N",
			"s": 0,
			"p": [
				4,
				6,
				7,
				8
			],
			"ring": [],
			"big": [],
			"l": [[4, 7], [6, 8]]
		},
		"uso": "historia"
	},
	{
		"id": "se",
		"pt": "se",
		"en": "if",
		"fam": "ligacao",
		"cap": 2,
		"lote": 1,
		"g": {
			"F": "R",
			"s": 0,
			"p": [4],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "puzzle"
	},
	{
		"id": "e",
		"pt": "e",
		"en": "and",
		"fam": "ligacao",
		"cap": 2,
		"lote": 1,
		"g": {
			"F": "R",
			"s": 0,
			"p": [3, 5],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "puzzle"
	},
	{
		"id": "com",
		"pt": "com",
		"en": "with",
		"fam": "ligacao",
		"cap": 4,
		"lote": 1,
		"g": {
			"F": "R",
			"s": 0,
			"p": [3, 5],
			"ring": [],
			"big": [],
			"l": [[3, 5]]
		},
		"uso": "puzzle"
	},
	{
		"id": "ou",
		"pt": "ou",
		"en": "or",
		"fam": "ligacao",
		"cap": 4,
		"lote": 1,
		"g": {
			"F": "R",
			"s": 0,
			"p": [1, 7],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "puzzle"
	},
	{
		"id": "porque",
		"pt": "porque",
		"en": "because",
		"fam": "ligacao",
		"cap": 5,
		"lote": 1,
		"g": {
			"F": "R",
			"s": 0,
			"p": [
				3,
				4,
				5
			],
			"ring": [],
			"big": [],
			"l": [[3, 4]]
		},
		"uso": "historia"
	},
	{
		"id": "para",
		"pt": "para",
		"en": "toward",
		"fam": "ligacao",
		"cap": 5,
		"lote": 1,
		"g": {
			"F": "R",
			"s": 0,
			"p": [
				1,
				3,
				5,
				7
			],
			"ring": [],
			"big": [],
			"l": [
				[1, 5],
				[3, 5],
				[5, 7]
			]
		},
		"uso": "puzzle"
	},
	{
		"id": "sem",
		"pt": "sem",
		"en": "without",
		"fam": "ligacao",
		"cap": 6,
		"lote": 1,
		"c": ["atravessar", "com"],
		"uso": "puzzle"
	},
	{
		"id": "agora",
		"pt": "agora",
		"en": "now",
		"fam": "posicao",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "L",
			"s": 0,
			"p": [4],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "puzzle"
	},
	{
		"id": "antes",
		"pt": "antes",
		"en": "before",
		"fam": "posicao",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "L",
			"s": 0,
			"p": [3],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "puzzle"
	},
	{
		"id": "depois",
		"pt": "depois",
		"en": "after",
		"fam": "posicao",
		"cap": 1,
		"lote": 1,
		"g": {
			"F": "L",
			"s": 0,
			"p": [5],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "puzzle"
	},
	{
		"id": "sempre",
		"pt": "sempre",
		"en": "always",
		"fam": "posicao",
		"cap": 3,
		"lote": 1,
		"g": {
			"F": "L",
			"s": 0,
			"p": [3, 5],
			"ring": [],
			"big": [],
			"l": [[3, 5]]
		},
		"uso": "puzzle"
	},
	{
		"id": "acima",
		"pt": "acima",
		"en": "above",
		"fam": "posicao",
		"cap": 5,
		"lote": 1,
		"g": {
			"F": "L",
			"s": 0,
			"p": [1],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "puzzle"
	},
	{
		"id": "abaixo",
		"pt": "abaixo",
		"en": "below",
		"fam": "posicao",
		"cap": 5,
		"lote": 1,
		"g": {
			"F": "L",
			"s": 0,
			"p": [7],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "puzzle"
	},
	{
		"id": "dentro",
		"pt": "dentro",
		"en": "inside",
		"fam": "posicao",
		"cap": 6,
		"lote": 1,
		"g": {
			"F": "L",
			"s": 0,
			"p": [],
			"ring": [4],
			"big": [],
			"l": []
		},
		"uso": "puzzle"
	},
	{
		"id": "perto",
		"pt": "perto",
		"en": "near",
		"fam": "posicao",
		"cap": 5,
		"lote": 1,
		"g": {
			"F": "L",
			"s": 0,
			"p": [3, 4],
			"ring": [],
			"big": [],
			"l": [[3, 4]]
		},
		"uso": "puzzle"
	},
	{
		"id": "longe",
		"pt": "longe",
		"en": "far",
		"fam": "posicao",
		"cap": 5,
		"lote": 1,
		"g": {
			"F": "L",
			"s": 0,
			"p": [3, 5],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "puzzle"
	},
	{
		"id": "nunca",
		"pt": "nunca",
		"en": "never",
		"fam": "posicao",
		"cap": 3,
		"lote": 1,
		"c": ["atravessar", "sempre"],
		"uso": "puzzle"
	},
	{
		"id": "fora",
		"pt": "fora",
		"en": "outside",
		"fam": "posicao",
		"cap": 6,
		"lote": 1,
		"c": ["atravessar", "dentro"],
		"uso": "puzzle"
	},
	{
		"id": "eu",
		"pt": "eu",
		"en": "I",
		"fam": "ser",
		"cap": 2,
		"lote": 2,
		"g": {
			"F": "U",
			"s": 0,
			"p": [7],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "historia"
	},
	{
		"id": "ele",
		"pt": "ele / ela",
		"en": "he / she",
		"fam": "ser",
		"cap": 3,
		"lote": 2,
		"g": {
			"F": "U",
			"s": 0,
			"p": [5],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "historia"
	},
	{
		"id": "nos",
		"pt": "nós",
		"en": "we",
		"fam": "ser",
		"cap": 3,
		"lote": 2,
		"g": {
			"F": "U",
			"s": 0,
			"p": [4, 7],
			"ring": [],
			"big": [],
			"l": [[4, 7]]
		},
		"uso": "historia"
	},
	{
		"id": "amigo",
		"pt": "amigo",
		"en": "friend",
		"fam": "ser",
		"cap": 4,
		"lote": 2,
		"g": {
			"F": "U",
			"s": 0,
			"p": [3, 5],
			"ring": [],
			"big": [],
			"l": [[3, 5]]
		},
		"uso": "historia"
	},
	{
		"id": "coisa",
		"pt": "coisa",
		"en": "thing",
		"fam": "coisa",
		"cap": 2,
		"lote": 2,
		"g": {
			"F": "full",
			"s": 0,
			"p": [4],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "puzzle"
	},
	{
		"id": "mundo",
		"pt": "mundo",
		"en": "world",
		"fam": "coisa",
		"cap": 5,
		"lote": 2,
		"c": ["todos", "coisa"],
		"uso": "historia"
	},
	{
		"id": "casa",
		"pt": "casa",
		"en": "house",
		"fam": "coisa",
		"cap": 1,
		"lote": 2,
		"c": ["sala", "muitos"],
		"uso": "historia"
	},
	{
		"id": "palavra",
		"pt": "palavra",
		"en": "word",
		"fam": "coisa",
		"cap": 3,
		"lote": 2,
		"c": ["dizer", "resultado"],
		"uso": "historia"
	},
	{
		"id": "quem",
		"pt": "quem",
		"en": "who",
		"fam": "ser",
		"cap": 3,
		"lote": 2,
		"c": ["alguem", "perg"],
		"uso": "historia"
	},
	{
		"id": "oque",
		"pt": "o quê",
		"en": "what",
		"fam": "coisa",
		"cap": 3,
		"lote": 2,
		"c": ["coisa", "perg"],
		"uso": "historia"
	},
	{
		"id": "onde",
		"pt": "onde",
		"en": "where",
		"fam": "posicao",
		"cap": 3,
		"lote": 2,
		"c": ["lugar", "perg"],
		"uso": "historia"
	},
	{
		"id": "porquep",
		"pt": "por quê",
		"en": "why",
		"fam": "ligacao",
		"cap": 3,
		"lote": 2,
		"c": ["porque", "perg"],
		"uso": "historia"
	},
	{
		"id": "quando",
		"pt": "quando",
		"en": "when",
		"fam": "posicao",
		"cap": 3,
		"lote": 2,
		"c": ["tempo", "perg"],
		"uso": "historia"
	},
	{
		"id": "primeiro",
		"pt": "primeiro",
		"en": "first",
		"fam": "qualidade",
		"cap": 2,
		"lote": 2,
		"g": {
			"F": "V",
			"s": 0,
			"p": [1],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "puzzle"
	},
	{
		"id": "ultimo",
		"pt": "último",
		"en": "last",
		"fam": "qualidade",
		"cap": 7,
		"lote": 2,
		"g": {
			"F": "V",
			"s": 0,
			"p": [7],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "puzzle"
	},
	{
		"id": "grande",
		"pt": "grande",
		"en": "big",
		"fam": "qualidade",
		"cap": 1,
		"lote": 2,
		"g": {
			"F": "V",
			"s": 0,
			"p": [
				0,
				2,
				6,
				8
			],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "puzzle"
	},
	{
		"id": "pequeno",
		"pt": "pequeno",
		"en": "small",
		"fam": "qualidade",
		"cap": 1,
		"lote": 2,
		"g": {
			"F": "V",
			"s": 0,
			"p": [4],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "puzzle"
	},
	{
		"id": "novo",
		"pt": "novo",
		"en": "new",
		"fam": "qualidade",
		"cap": 3,
		"lote": 2,
		"g": {
			"F": "V",
			"s": 0,
			"p": [1, 4],
			"ring": [],
			"big": [],
			"l": [[1, 4]]
		},
		"uso": "historia"
	},
	{
		"id": "velho",
		"pt": "velho",
		"en": "old",
		"fam": "qualidade",
		"cap": 3,
		"lote": 2,
		"g": {
			"F": "V",
			"s": 0,
			"p": [4, 7],
			"ring": [],
			"big": [],
			"l": [[4, 7]]
		},
		"uso": "historia"
	},
	{
		"id": "bom",
		"pt": "bom",
		"en": "good",
		"fam": "qualidade",
		"cap": 4,
		"lote": 2,
		"g": {
			"F": "V",
			"s": 0,
			"p": [
				2,
				3,
				7
			],
			"ring": [],
			"big": [],
			"l": [[2, 7], [3, 7]]
		},
		"uso": "historia"
	},
	{
		"id": "mau",
		"pt": "mau",
		"en": "bad",
		"fam": "qualidade",
		"cap": 4,
		"lote": 2,
		"c": ["bom", "oposto"],
		"uso": "historia"
	},
	{
		"id": "outro",
		"pt": "outro",
		"en": "other",
		"fam": "qualidade",
		"cap": 4,
		"lote": 2,
		"g": {
			"F": "V",
			"s": 0,
			"p": [3, 5],
			"ring": [],
			"big": [],
			"l": []
		},
		"uso": "puzzle"
	},
	{
		"id": "vazio",
		"pt": "vazio",
		"en": "empty",
		"fam": "qualidade",
		"cap": 2,
		"lote": 2,
		"g": {
			"F": "V",
			"s": 0,
			"p": [],
			"ring": [4],
			"big": [],
			"l": []
		},
		"uso": "puzzle"
	},
	{
		"id": "fazer",
		"pt": "fazer",
		"en": "do / make",
		"fam": "verbo",
		"cap": 2,
		"lote": 2,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				0,
				2,
				4,
				8
			],
			"ring": [],
			"big": [],
			"l": [
				[0, 4],
				[2, 4],
				[4, 8]
			]
		},
		"uso": "puzzle"
	},
	{
		"id": "ter",
		"pt": "ter",
		"en": "have",
		"fam": "verbo",
		"cap": 4,
		"lote": 2,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				0,
				4,
				6
			],
			"ring": [],
			"big": [],
			"l": [[0, 4], [4, 6]]
		},
		"uso": "historia"
	},
	{
		"id": "poder",
		"pt": "poder",
		"en": "can",
		"fam": "verbo",
		"cap": 4,
		"lote": 2,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				2,
				4,
				8
			],
			"ring": [],
			"big": [],
			"l": [[2, 4], [4, 8]]
		},
		"uso": "historia"
	},
	{
		"id": "cair",
		"pt": "cair",
		"en": "fall",
		"fam": "verbo",
		"cap": 5,
		"lote": 2,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				2,
				5,
				7,
				8
			],
			"ring": [],
			"big": [],
			"l": [
				[2, 5],
				[5, 8],
				[7, 8]
			]
		},
		"uso": "puzzle"
	},
	{
		"id": "voltar",
		"pt": "voltar",
		"en": "return",
		"fam": "verbo",
		"cap": 5,
		"lote": 2,
		"g": {
			"F": "",
			"s": 0,
			"p": [
				1,
				3,
				5,
				7
			],
			"ring": [],
			"big": [],
			"l": [
				[1, 3],
				[3, 5],
				[3, 7]
			]
		},
		"uso": "puzzle"
	},
	{
		"id": "ficar",
		"pt": "ficar",
		"en": "stay",
		"fam": "verbo",
		"cap": 3,
		"lote": 2,
		"g": {
			"F": "",
			"s": 0,
			"p": [3, 5],
			"ring": [4],
			"big": [],
			"l": [[3, 4], [4, 5]]
		},
		"uso": "puzzle"
	},
	{
		"id": "dever",
		"pt": "dever",
		"en": "must",
		"fam": "verbo",
		"cap": 7,
		"lote": 2,
		"c": ["seguir", "lei"],
		"uso": "historia"
	},
	{
		"id": "ajudar",
		"pt": "ajudar",
		"en": "help",
		"fam": "verbo",
		"cap": 4,
		"lote": 2,
		"c": ["dar", "com"],
		"uso": "historia"
	},
	{
		"id": "esperar",
		"pt": "esperar",
		"en": "wait",
		"fam": "verbo",
		"cap": 2,
		"lote": 2,
		"c": ["ficar", "depois"],
		"uso": "historia"
	},
	{
		"id": "viver",
		"pt": "viver",
		"en": "live",
		"fam": "verbo",
		"cap": 6,
		"lote": 2,
		"c": ["igual", "vida"],
		"uso": "historia"
	},
	{
		"id": "morrer",
		"pt": "morrer",
		"en": "die",
		"fam": "verbo",
		"cap": 6,
		"lote": 2,
		"c": ["igual", "morte"],
		"uso": "historia"
	},
	{
		"id": "pensar",
		"pt": "pensar",
		"en": "think",
		"fam": "verbo",
		"cap": 3,
		"lote": 2,
		"c": ["dizer", "dentro"],
		"uso": "historia"
	},
	{
		"id": "sentir",
		"pt": "sentir",
		"en": "feel",
		"fam": "verbo",
		"cap": 4,
		"lote": 2,
		"c": ["pegar", "dentro"],
		"uso": "historia"
	},
	{
		"id": "lancar",
		"pt": "lançar",
		"en": "throw / cast",
		"fam": "verbo",
		"cap": 3,
		"lote": 2,
		"c": ["ir", "dado"],
		"uso": "historia"
	},
	{
		"id": "pousar",
		"pt": "pousar",
		"en": "land",
		"fam": "verbo",
		"cap": 2,
		"lote": 2,
		"c": ["vir", "chao"],
		"uso": "historia"
	},
	{
		"id": "esperanca",
		"pt": "esperança",
		"en": "hope",
		"fam": "conceito",
		"cap": 6,
		"lote": 2,
		"c": ["querer", "depois"],
		"uso": "historia"
	},
	{
		"id": "tristeza",
		"pt": "tristeza",
		"en": "sadness",
		"fam": "conceito",
		"cap": 6,
		"lote": 2,
		"c": ["vida", "menos"],
		"uso": "historia"
	},
	{
		"id": "alegria",
		"pt": "alegria",
		"en": "joy",
		"fam": "conceito",
		"cap": 6,
		"lote": 2,
		"c": ["vida", "mais"],
		"uso": "historia"
	},
	{
		"id": "saudade",
		"pt": "saudade",
		"en": "longing",
		"fam": "conceito",
		"cap": 6,
		"lote": 2,
		"c": ["memoria", "querer"],
		"uso": "historia"
	},
	{
		"id": "raiva",
		"pt": "raiva",
		"en": "anger",
		"fam": "conceito",
		"cap": 6,
		"lote": 2,
		"c": ["fogo", "medo"],
		"uso": "historia"
	},
	{
		"id": "quente",
		"pt": "quente",
		"en": "hot",
		"fam": "qualidade",
		"cap": 2,
		"lote": 3,
		"g": {
			"F": "V",
			"s": 0,
			"p": [
				1,
				6,
				8
			],
			"ring": [],
			"big": [],
			"l": [[1, 6], [1, 8]]
		},
		"uso": "puzzle"
	},
	{
		"id": "frio",
		"pt": "frio",
		"en": "cold",
		"fam": "qualidade",
		"cap": 2,
		"lote": 3,
		"c": ["quente", "oposto"],
		"uso": "puzzle"
	},
	{
		"id": "forte",
		"pt": "forte",
		"en": "strong",
		"fam": "qualidade",
		"cap": 5,
		"lote": 3,
		"g": {
			"F": "V",
			"s": 0,
			"p": [
				1,
				3,
				5,
				7
			],
			"ring": [],
			"big": [],
			"l": [[1, 7], [3, 5]]
		},
		"uso": "historia"
	},
	{
		"id": "fraco",
		"pt": "fraco",
		"en": "weak",
		"fam": "qualidade",
		"cap": 5,
		"lote": 3,
		"c": ["forte", "oposto"],
		"uso": "historia"
	},
	{
		"id": "escuro",
		"pt": "escuro",
		"en": "dark",
		"fam": "qualidade",
		"cap": 1,
		"lote": 3,
		"c": ["luz", "oposto"],
		"uso": "puzzle"
	},
	{
		"id": "som",
		"pt": "som",
		"en": "sound",
		"fam": "conceito",
		"cap": 3,
		"lote": 3,
		"g": {
			"F": "N",
			"s": 0,
			"p": [
				2,
				4,
				5,
				8
			],
			"ring": [],
			"big": [],
			"l": [
				[2, 4],
				[4, 5],
				[4, 8]
			]
		},
		"uso": "puzzle"
	},
	{
		"id": "silencio",
		"pt": "silêncio",
		"en": "silence",
		"fam": "conceito",
		"cap": 3,
		"lote": 3,
		"c": ["som", "oposto"],
		"uso": "historia"
	},
	{
		"id": "dia",
		"pt": "dia",
		"en": "day",
		"fam": "conceito",
		"cap": 3,
		"lote": 3,
		"c": ["luz", "tempo"],
		"uso": "historia"
	},
	{
		"id": "noite",
		"pt": "noite",
		"en": "night",
		"fam": "conceito",
		"cap": 3,
		"lote": 3,
		"c": ["escuro", "tempo"],
		"uso": "historia"
	},
	{
		"id": "segredo",
		"pt": "segredo",
		"en": "secret",
		"fam": "conceito",
		"cap": 4,
		"lote": 3,
		"c": ["palavra", "dentro"],
		"uso": "historia"
	},
	{
		"id": "mestre",
		"pt": "mestre",
		"en": "master",
		"fam": "ser",
		"cap": 4,
		"lote": 3,
		"c": ["saber", "agente"],
		"uso": "historia"
	},
	{
		"id": "pai",
		"pt": "pai",
		"en": "father",
		"fam": "ser",
		"cap": 4,
		"lote": 3,
		"c": ["alguem", "velho"],
		"uso": "historia"
	},
	{
		"id": "filho",
		"pt": "filho",
		"en": "child",
		"fam": "ser",
		"cap": 4,
		"lote": 3,
		"c": ["alguem", "novo"],
		"uso": "historia"
	},
	{
		"id": "achar",
		"pt": "achar",
		"en": "find",
		"fam": "verbo",
		"cap": 3,
		"lote": 3,
		"c": ["ver", "pegar"],
		"uso": "historia"
	},
	{
		"id": "perder",
		"pt": "perder",
		"en": "lose",
		"fam": "verbo",
		"cap": 3,
		"lote": 3,
		"c": ["achar", "oposto"],
		"uso": "historia"
	},
	{
		"id": "ouvir",
		"pt": "ouvir",
		"en": "hear",
		"fam": "verbo",
		"cap": 3,
		"lote": 3,
		"c": ["pegar", "som"],
		"uso": "historia"
	}
].map((w) => [w.id, w]));
function glyphsOf(id) {
	const w = LEX[id];
	if (!w) return [];
	if (w.g) return [w.g];
	return (w.c ?? []).flatMap(glyphsOf);
}
// src/ui/conto/telaviva.ts
const COR = {
	[-1]: [
		138,
		138,
		158
	],
	0: [
		186,
		184,
		198
	],
	1: [
		212,
		209,
		214
	],
	2: [
		234,
		230,
		224
	],
	3: [
		252,
		249,
		242
	],
	4: [
		66,
		70,
		104
	],
	5: [
		112,
		115,
		154
	],
	6: [
		255,
		180,
		88
	],
	7: [
		150,
		236,
		216
	],
	8: [
		226,
		110,
		52
	],
	9: [
		255,
		253,
		248
	],
	10: [
		158,
		154,
		158
	]
};
const NOITE = [
	[
		8,
		9,
		20
	],
	[
		12,
		14,
		30
	],
	[
		18,
		20,
		42
	],
	[
		26,
		28,
		56
	],
	[
		36,
		36,
		66
	]
];
const DIA = [
	[
		45,
		44,
		58
	],
	[
		51,
		48,
		61
	],
	[
		58,
		53,
		63
	],
	[
		65,
		58,
		64
	],
	[
		71,
		63,
		66
	]
];
const COR_DIA = {
	[-1]: [
		160,
		150,
		148
	],
	4: [
		113,
		104,
		110
	],
	5: [
		160,
		149,
		146
	],
	0: [
		201,
		194,
		190
	],
	1: [
		219,
		213,
		207
	]
};
const meio = (a, b, u) => [
	Math.round(a[0] + (b[0] - a[0]) * u),
	Math.round(a[1] + (b[1] - a[1]) * u),
	Math.round(a[2] + (b[2] - a[2]) * u)
];
const RAMPA = [
	...NOITE,
	[
		60,
		62,
		100
	],
	[
		112,
		114,
		152
	],
	[
		176,
		178,
		202
	],
	[
		232,
		230,
		236
	]
];
const raio = (g, u, i) => Math.max(1, Math.round(u * (g.big.includes(i) ? .38 : g.s ? .2 : .27)));
const traco$1 = (u) => u >= 7 ? 1 : 0;
function tintaDe(g, u) {
	const t = {
		x0: 99,
		y0: 99,
		x1: -99,
		y1: -99
	};
	const junta = (x, y, r) => {
		t.x0 = Math.min(t.x0, x - r);
		t.y0 = Math.min(t.y0, y - r);
		t.x1 = Math.max(t.x1, x + r);
		t.y1 = Math.max(t.y1, y + r);
	};
	const h = Math.round(u * 1.65);
	if (g.F) junta(-h, -h, traco$1(u)), junta(h, h, traco$1(u));
	for (const i of [...g.p, ...g.ring]) junta((i % 3 - 1) * u, (Math.floor(i / 3) - 1) * u, g.ring.includes(i) ? Math.round(u * .42) : raio(g, u, i));
	for (const [a, b] of g.l) for (const i of [a, b]) junta((i % 3 - 1) * u, (Math.floor(i / 3) - 1) * u, traco$1(u));
	return t;
}
function glifoPx(put, g, cx, cy, u) {
	const t = tintaDe(g, u);
	const ox = Math.round(cx - (t.x0 + t.x1) / 2);
	const oy = Math.round(cy - (t.y0 + t.y1) / 2);
	const lw = traco$1(u);
	const cel = (i) => [ox + (i % 3 - 1) * u, oy + (Math.floor(i / 3) - 1) * u];
	const quad = (x, y, r) => {
		for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) put(x + a, y + b);
	};
	const linha = (x0, y0, x1, y1) => {
		const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
		for (let k = 0; k <= n; k++) quad(Math.round(x0 + (x1 - x0) * k / n), Math.round(y0 + (y1 - y0) * k / n), lw);
	};
	const h = Math.round(u * 1.65);
	const [L, R, T, B] = [
		ox - h,
		ox + h,
		oy - h,
		oy + h
	];
	const F = g.F ?? "";
	if (F === "full" || F === "N" || F === "R" || F === "L") linha(L, T, R, T);
	if (F === "full" || F === "U" || F === "R" || F === "L") linha(L, B, R, B);
	if (F === "full" || F === "U" || F === "N" || F === "R" || F === "V") linha(L, T, L, B);
	if (F === "full" || F === "U" || F === "N" || F === "L" || F === "V") linha(R, T, R, B);
	for (const [a, b] of g.l) linha(...cel(a), ...cel(b));
	const disco = (x, y, r, dentro = -1) => {
		for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) {
			const d = a * a + b * b;
			if (d <= r * r + r * .8 && d > (dentro < 0 ? -1 : dentro * dentro)) put(x + a, y + b);
		}
	};
	for (const i of g.p) disco(...cel(i), raio(g, u, i));
	for (const i of g.ring) disco(...cel(i), Math.round(u * .42), Math.round(u * .42) - 2);
}
function folhaBalao(ws, H, s, rabo = [0, 0]) {
	const u = Math.max(4, 2 * Math.round(H / 92 * (H < 260 ? 1.3 : 1) * s));
	const gl = [];
	let w = 0;
	ws.forEach((id, i) => glyphsOf(id).forEach((d, j) => {
		if (i || j) w += Math.round(u * (j ? .75 : 1.7));
		const t = tintaDe(d, u);
		gl.push({
			d,
			t,
			x: w
		});
		w += t.x1 - t.x0 + 1;
	}));
	const alt = Math.round(u * 1.65) * 2 + 1 + 2 * traco$1(u);
	const pad = Math.round(u * .95);
	const bw = w + pad * 2;
	const bh = alt + pad * 2;
	const comp = Math.round(Math.min(rabo[0], u * 3.4));
	const F = {
		w: bw + 2,
		h: bh + comp + 2,
		cx: (bw >> 1) + 1,
		cy: (bh >> 1) + 1,
		d: new Uint8Array((bw + 2) * (bh + comp + 2))
	};
	const put = (x, y, v) => {
		if (x >= 0 && y >= 0 && x < F.w && y < F.h) F.d[y * F.w + x] = v;
	};
	const canto = Math.max(2, Math.round(u * .5));
	for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) {
		const ex = Math.max(canto - x, x - (bw - 1 - canto), 0);
		const ey = Math.max(canto - y, y - (bh - 1 - canto), 0);
		if (ex * ex + ey * ey <= canto * canto + .5) put(x + 1, y + 1, y > bh - 1 - Math.round(u * .35) ? 2 : 1);
	}
	if (comp > 2) for (let i = -2; i <= comp; i++) {
		const m = u * .8 * (1 - Math.max(0, i) / comp);
		const c = F.cx + rabo[1] * i;
		for (let x = Math.round(c - m); x <= Math.round(c + m); x++) put(x, bh + i, 1);
	}
	const x0 = F.cx - Math.floor(w / 2);
	for (const m of gl) glifoPx((x, y) => put(x, y, 3), m.d, x0 + m.x + (m.t.x1 - m.t.x0) / 2, F.cy, u);
	return F;
}
function makeTela() {
	const canvas = document.createElement("canvas");
	const g = canvas.getContext("2d");
	let W = 0;
	let H = 0;
	let img = null;
	let tone = /* @__PURE__ */ new Int8Array(0);
	let fundo = /* @__PURE__ */ new Float32Array(0);
	let q = {
		bx: 0,
		by: 0,
		sc: 1,
		cheia: true
	};
	const resize = (w, h) => {
		if (w === W && h === H) return;
		W = canvas.width = w;
		H = canvas.height = h;
		img = g.createImageData(W, H);
		tone = new Int8Array(W * H);
		const larga = W / H > 1.85;
		const sc = Math.max(W / (larga ? 127 : 120), H / 67.5);
		q = {
			bx: W / 2 - 60 * sc,
			by: H / 2 - (larga ? 27 : 25) * sc,
			sc,
			cheia: true
		};
		fundo = new Float32Array(W * H);
		for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
			const dx = (x / W - .5) * 2;
			const dy = (y / H - .5) * 2;
			fundo[y * W + x] = y / H * 3.9 + bayer(x, y) * .95 - .4 + (hash(x >> 1, y >> 1) - .5) * .22 - .8 * Math.max(0, dx * dx + dy * dy - .9);
		}
	};
	const balao = (b, put) => {
		const k = b.k ?? 1;
		if (k <= 0) return;
		const u = Math.max(4, 2 * Math.round(H / 92 * (H < 260 ? 1.3 : 1) * (b.s ?? 1)));
		const X = (x) => q.bx + x * q.sc;
		const Y = (y) => q.by + y * q.sc;
		const vao = Math.round(u * .75);
		const entre = Math.round(u * 1.7);
		const gl = [];
		let w = 0;
		b.w.forEach((id, i) => glyphsOf(id).forEach((d, j) => {
			if (i || j) w += j ? vao : entre;
			const t = tintaDe(d, u);
			gl.push({
				d,
				t,
				x: w
			});
			w += t.x1 - t.x0 + 1;
		}));
		const alt = Math.round(u * 1.65) * 2 + 1 + 2 * traco$1(u);
		const pad = Math.round(u * .95);
		const pop = k < 1 ? .55 + .55 * k : 1;
		const bw = Math.round((w + pad * 2) * pop);
		const bh = Math.round((alt + pad * 2) * pop);
		const cx = Math.round(b.livre ? X(b.x) : Math.max(bw / 2 + 5, Math.min(W - bw / 2 - 5, X(b.x))));
		const cy = Math.round(b.livre ? Y(b.y) : Math.max(bh / 2 + 5, Math.min(H - bh / 2 - 5, Y(b.y))));
		const L = cx - (bw >> 1);
		const T = cy - (bh >> 1);
		const tx = X(b.tx);
		const ty = Y(b.ty);
		const baixo = ty > cy;
		const canto = Math.max(2, Math.round(u * .5));
		const papel = b.frio ? [
			206,
			208,
			222
		] : [
			232,
			218,
			184
		];
		const sombra = b.frio ? [
			178,
			180,
			200
		] : [
			208,
			188,
			146
		];
		const borda = [
			22,
			14,
			14
		];
		const caixa = (o, c) => {
			for (let y = T - o; y < T + bh + o; y++) for (let x = L - o; x < L + bw + o; x++) {
				const ex = Math.max(L + canto - x, x - (L + bw - 1 - canto), 0);
				const ey = Math.max(T + canto - y, y - (T + bh - 1 - canto), 0);
				if (ex * ex + ey * ey <= (canto + o) * (canto + o) + .5) put(x, y, c(x, y));
			}
		};
		const rx = Math.max(L + canto + u, Math.min(L + bw - canto - u, cx + (tx - cx) * .55));
		const ry = baixo ? T + bh - 1 : T;
		const comp = Math.min(Math.abs(ty - ry), u * 3.4) * pop;
		const rabo = (o, c) => {
			const n = Math.round(comp) + o;
			const dir = Math.max(-.9, Math.min(.9, (tx - rx) / Math.max(6, Math.abs(ty - ry))));
			for (let i = o ? 0 : -2; i <= n; i++) {
				const f = Math.max(0, i / Math.max(1, comp));
				const m = Math.max(0, u * .8 * (1 - f)) + o;
				const yy = baixo ? ry + i : ry - i;
				for (let x = Math.round(rx + dir * i - m); x <= Math.round(rx + dir * i + m); x++) put(x, yy, c);
			}
		};
		const O = Math.max(1, Math.round(H / 200));
		if (b.some) {
			const p0 = put;
			const so = b.some;
			put = (x, y, c) => {
				if (bayer(x, y) >= so((x - q.bx) / q.sc, (y - q.by) / q.sc)) p0(x, y, c);
			};
		}
		if (b.fio) {
			const ps = b.fio.map(([x, y]) => [X(x), Y(y)]);
			const l = ps.slice(1).map((p, i) => Math.hypot(p[0] - ps[i][0], p[1] - ps[i][1]));
			const tot = l.reduce((a, v) => a + v, 0) || 1;
			const tira = (o, c) => {
				let ac = 0;
				l.forEach((d, i) => {
					for (let s = 0; s <= d; s += .7) {
						const f = (ac + s) / tot;
						const m = Math.max(.5, u * .62 * (1 - f) ** .8) + o;
						const x0 = ps[i][0] + (ps[i + 1][0] - ps[i][0]) * s / (d || 1);
						const y0 = ps[i][1] + (ps[i + 1][1] - ps[i][1]) * s / (d || 1);
						for (let y = Math.round(y0 - m); y <= Math.round(y0 + m); y++) {
							const w = Math.sqrt(Math.max(0, m * m - (y - y0) ** 2));
							for (let x = Math.round(x0 - w); x <= Math.round(x0 + w); x++) put(x, y, c);
						}
					}
					ac += d;
				});
			};
			caixa(O, () => borda);
			tira(O, borda);
			tira(0, papel);
		} else {
			caixa(O, () => borda);
			rabo(O, borda);
		}
		caixa(0, (x, y) => y > T + bh - 1 - Math.round(u * .35) || hash(x, y) < .05 ? sombra : papel);
		if (!b.fio) rabo(0, papel);
		if (k < .7) return;
		const x0 = cx - Math.floor(w / 2);
		const n = b.n ?? 99;
		gl.forEach((m, i) => i < n && glifoPx((x, y) => put(x, y, [
			44,
			27,
			20
		]), m.d, x0 + m.x + (m.t.x1 - m.t.x0) / 2, cy, u));
	};
	return {
		canvas,
		resize,
		escala: () => q,
		pinta(cena, passo, veu = 0) {
			if (!img) return;
			const d = img.data;
			pintaVivo(tone, W, H, cena, q, passo);
			const luz = Math.max(0, Math.min(1, cena.luz ?? 0));
			const neg = luz > .86;
			const esc = cena.escuro ?? 0;
			const dia = cena.dia ?? 0;
			const RA = dia > 0 ? RAMPA.map((c, k) => k < 5 ? meio(c, DIA[k], dia) : c) : RAMPA;
			const CO = dia > 0 ? {
				...COR,
				...Object.fromEntries(Object.entries(COR_DIA).map(([k, c]) => [k, meio(COR[+k], c, dia)]))
			} : COR;
			const d32 = new Uint32Array(d.buffer);
			const p32 = (c) => 255 << 24 | c[2] << 16 | c[1] << 8 | c[0];
			const RA32 = RA.map(p32);
			const CO32 = [];
			for (let t = -1; t <= 10; t++) CO32[t + 1] = p32(neg && t !== 7 && t !== 9 ? NOITE[t === 4 || t === 5 ? 4 : 1] : CO[t]);
			const VEU = p32([
				5,
				4,
				10
			]);
			const VELA = p32([
				92,
				56,
				48
			]);
			const FRIA = p32([
				44,
				88,
				96
			]);
			let halo = false;
			for (let i = 0, n = W * H; i < n && !halo; i++) halo = tone[i] === 6 || tone[i] === 7;
			const mais = -esc * 4 + luz * 8;
			for (let i = 0, y = 0; y < H; y++) for (let x = 0; x < W; x++, i++) {
				const t = tone[i];
				if (veu > 0 && bayer(x, y) < veu) d32[i] = VEU;
				else if (t > -2) d32[i] = CO32[t + 1];
				else {
					const f = fundo[i];
					let c = RA32[Math.max(0, Math.min(8, Math.floor((f < 0 ? 0 : f > 4.9 ? 4.9 : f) + mais)))];
					if (halo && x > 4 && y > 4 && x < W - 4 && y < H - 4) {
						let v = 0;
						let e = 0;
						for (const j of [
							i + 2,
							i - 2,
							i + 2 * W,
							i - 2 * W,
							i + 4 + W,
							i - 4 - W,
							i + 1 + 4 * W,
							i - 1 - 4 * W
						]) {
							const s = tone[j];
							if (s === 6) v++;
							else if (s === 7) e++;
						}
						if (v && bayer(x, y) < v * .15) c = VELA;
						else if (e && bayer(x, y) < e * .17) c = FRIA;
					}
					d32[i] = c;
				}
			}
			const put = (x, y, c) => {
				if (x < 0 || y < 0 || x >= W || y >= H || veu > 0 && bayer(x, y) < veu) return;
				const o = (y * W + x) * 4;
				d[o] = c[0];
				d[o + 1] = c[1];
				d[o + 2] = c[2];
			};
			for (const b of cena.b ?? []) balao(b, put);
			g.putImageData(img, 0, 0);
		}
	};
}
// src/ui/conto/baldes2.ts
const NADA$2 = -9;
const VIRA13 = 1.6;
const REFAZ13 = 5.8;
const YW = 25.4;
const BAL = {
	x: 67,
	y: 4.4,
	s: 1.42,
	tx: 63,
	ty: 14.2
};
const IX = 50;
const IY = 44.8;
let folha13 = null;
const naAgua = (i, t, q) => {
	const o = [];
	const w = (p) => {
		const y = 2 * YW - p[1];
		const d = y - YW;
		return [p[0] + (.1 + .024 * d) * Math.sin(y * 1.7 + t * 2.1) * (1 + 5 * q), y];
	};
	for (const x of i) if ("f" in x) {
		if (x.x || x.v) continue;
		o.push({
			f: x.f.map(w),
			k: x.k * .42,
			t: x.k ? 4 : void 0
		});
	} else if ("p" in x) {
		if (x.apaga) continue;
		const p = [];
		x.p.forEach((a, k) => {
			const b = x.p[k + 1];
			const n = b ? Math.max(1, Math.ceil(Math.abs(b[1] - a[1]) / 1.3)) : 1;
			for (let m = 0; m < n; m++) p.push(w(b ? [mix(a[0], b[0], m / n), mix(a[1], b[1], m / n)] : a));
		});
		o.push({
			p,
			fino: true,
			t: x.t === 4 ? 4 : 5
		});
	}
	return o;
};
const reflexo = (t, q, frente, cx, cy, zo) => (X, Y, Q) => {
	if (!folha13 || folha13.H !== Q.H) folha13 = {
		H: Q.H,
		f: folhaBalao(HISTORIA3_BALAO2, Q.H, BAL.s, [Math.max(0, (BAL.ty - BAL.y) * Q.sc - 34 * (Q.H / 360)), -.35])
	};
	const F = folha13.f;
	const e = Q.H / 360;
	const rx = (X - (Q.bx + cx * Q.sc)) / zo;
	const ry = (Y - (Q.by + cy * Q.sc)) / zo;
	if (Math.abs(ry) > 100 * e || Math.abs(rx) > 330 * e) return NADA$2;
	const d = Math.abs(rx / Q.sc + BAL.x - IX);
	const l = q <= 0 ? 0 : q * cl((frente - d) / 14);
	const fx = Math.floor(ry / (3 * e));
	let sx = rx + e * (.9 * Math.sin(Y / e / zo * .33 + t * 2.3) + .5 * Math.sin(Y / e / zo * .9 - t * 3.1));
	let sy = -ry;
	if (l > 0) {
		sx = sx / (1 + .5 * l) + l * e * ((hash(fx + 60, 3) - .5) * 84 + 20 * Math.sin(fx * 1.27 + t * 5));
		sy = sy / (1 + .42 * l) + l * e * 5 * Math.sin(sx / e * .06 + t * 4 + fx);
		const cw = (30 - 14 * l) * e;
		const c = Math.floor((sx + fx * 11 * e) / cw);
		const f = (sx + fx * 11 * e) / cw - c;
		if (Math.abs(f - .5) > .5 * (1 - .78 * l * (.45 + .55 * hash(c + 90, fx + 40)))) return NADA$2;
		if (hash(c * 3 + 200, fx * 5 + 300) < .5 * l) return NADA$2;
		if (l > .2 && (Math.floor(ry / e) % 3 + 3) % 3 === 2) return NADA$2;
	}
	const a = Math.round(sx) + F.cx;
	const b = Math.round(sy) + F.cy;
	if (a < 0 || b < 0 || a >= F.w || b >= F.h) return NADA$2;
	const v = F.d[b * F.w + a];
	if (v === 0) return NADA$2;
	if (v === 3) return -2;
	const yy = Y / e / zo;
	const xx = X / e / zo;
	if (Math.sin(yy * .62 + 1.4 * Math.sin(xx * .021 + t * .9) - t * 1.3) > .86 && Math.sin(xx * .05 + yy * 1.7 + t * .7) > -.2) return hash(X, Y) < .55 ? 5 : 10;
	return hash(X * 3, Y * 7) < .1 ? 5 : 10;
};
const RODAS = [
	[
		-6.6,
		11.8,
		5
	],
	[
		-.6,
		10.6,
		5
	],
	[
		3.6,
		10.9,
		5
	],
	[
		8,
		10.5,
		5
	],
	[
		12.4,
		12.4,
		4
	]
];
const praca13 = (t) => {
	const R = new Risco({
		p: [
			1.5,
			1.9,
			-9
		],
		yaw: 0,
		pitch: -6.14,
		f: 95
	});
	R.dia = true;
	const fundo = [];
	const q = rnd(1313);
	for (let x = -26; x < 32; x += 5.4 + q()) {
		if (x > -9 && x < 14) {
			q();
			q();
			q();
			continue;
		}
		const h = 2.7 + q() * 2.3;
		const z = 21 + 3 * q();
		const d = R.dist(x + 2.5, 2, z);
		R.bota(d + 4, R.caixa(x + 1.5, .8, z + 6, x + 6, .8 + h + 2.2 + q(), z + 10, { na: fachada(R, Math.round(x * 5) + 7, .8 + h, 2.2, d + 6, false) }));
		R.bota(d, R.caixa(x, .8, z, x + 5, .8 + h, z + 5, { na: fachada(R, Math.round(x * 3) + 2, .8, h, d, true) }));
	}
	R.bota(60, R.caixa(-9, .8, 24, 18.6, 1.9, 24.6, { fr: .2 }));
	R.o.sort((a, b) => b.d - a.d);
	{
		const s2 = Array.from({ length: 30 }, (_, k) => [-8 + k * 4.7, 12.6 + 1.3 * Math.sin(k * .8 + 1) + .8 * Math.sin(k * 1.9)]);
		fundo.push({
			f: [
				...s2,
				[130, 24],
				[-8, 24]
			],
			k: 0
		}, {
			f: [
				...s2,
				[130, 24],
				[-8, 24]
			],
			k: .12,
			t: 4
		}, {
			p: s2,
			c: true,
			fino: true,
			t: 5
		});
	}
	fundo.push(...R.o.flatMap((o) => o.i));
	fundo.push(...R.f([
		[
			-40,
			.8,
			8
		],
		[
			-40,
			.8,
			21
		],
		[
			40,
			.8,
			21
		],
		[
			40,
			.8,
			8
		]
	], 0), ...R.f([
		[
			-40,
			.8,
			8
		],
		[
			-40,
			.8,
			21
		],
		[
			40,
			.8,
			21
		],
		[
			40,
			.8,
			8
		]
	], .3, 5));
	const pa = [
		[
			-40,
			0,
			8
		],
		[
			-40,
			.8,
			8
		],
		[
			40,
			.8,
			8
		],
		[
			40,
			0,
			8
		]
	];
	fundo.push(...R.f(pa, 0), ...R.f(pa, .42, 0), ...R.r([[
		-40,
		.8,
		8
	], [
		40,
		.8,
		8
	]], { e: .6 }), ...R.r([[
		-40,
		.4,
		8
	], [
		40,
		.4,
		8
	]], {
		apaga: true,
		fino: true
	}));
	for (let x = -20; x < 24; x += 1.5) for (const k of [0, 1]) fundo.push(...R.r([[
		x + k * .7,
		.4 * k,
		8
	], [
		x + k * .7,
		.4 * k + .4,
		8
	]], {
		apaga: true,
		fino: true
	}));
	const ge = [];
	RODAS.forEach(([x, z, n], m) => {
		for (let k = 0; k < n; k++) {
			const g = k / n * Math.PI * 2 + m;
			const px = x + Math.cos(g) * 1.15;
			const pz = z + Math.sin(g) * .9;
			const p = R.L.ponto([
				px,
				.8,
				pz
			]);
			if (!p) continue;
			const h = (1.62 + .16 * hash(k, m)) * p.k;
			const l = px < x ? 1 : -1;
			const costas2 = Math.sin(g) < .05;
			const fala = Math.max(0, Math.sin(t * 1.7 + m * 2 + k * 2.4)) ** 2;
			const br = [l * mix(12, 46, fala), l * mix(6, (costas2 ? 60 : 100) + 12 * Math.sin(t * 7 + k), fala)];
			const po = {
				...EM_PE,
				inc: l * 2,
				cab: l * (3 + 5 * Math.sin(t * 2.1 + k + m)),
				...l > 0 ? { bd: br } : { be: br }
			};
			const r = m === 1 && k === 0 ? DA_MANTA : POVO$1[(k * 3 + m) % 4];
			ge.push({
				z: pz,
				i: figura(p.x, p.y, h, po, {
					...r,
					rosto: costas2 ? 2 : l,
					vento: .5 * sopro$2(t, p.x)
				})
			});
		}
	});
	for (const [z, v, f, r] of [[
		16.5,
		.9,
		0,
		0
	], [
		18,
		-.8,
		9,
		2
	]]) {
		const x = ((f + t * v + 16) % 32 + 32) % 32 - 14;
		const p = R.L.ponto([
			x,
			.8,
			z
		]);
		if (p) ge.push({
			z,
			i: figura(p.x, p.y, 1.66 * p.k, andando(t * 5.5, Math.sign(v)), {
				...POVO$1[r],
				rosto: v > 0 ? 1 : -1,
				vento: sopro$2(t, x)
			})
		});
	}
	ge.sort((a, b) => b.z - a.z);
	return {
		fundo,
		gente: ge.flatMap((x) => x.i)
	};
};
const oReflexo = (t) => {
	const g = [];
	const bate = 1.98;
	const q = t < bate ? 0 : linha(t, [
		[bate, 0],
		[2.5300000000000002, .86],
		[3.4, 1],
		[4.2, .5],
		[5, .2],
		[REFAZ13, 0],
		[9, 0]
	]);
	const { fundo, gente } = praca13(t);
	g.push({
		i: [
			...sol(12, 1.5, 3.7, t),
			...nuvens(t + 78),
			...passaros(t, 86, 1.5, 5, 1.2, 2.2)
		],
		ferve: 3,
		t: 0
	}, {
		i: fundo,
		ferve: 0
	}, {
		i: gente,
		ferve: 3
	});
	const ag = [{
		f: [
			[-8, YW],
			[128, YW],
			[128, 64],
			[-8, 64]
		],
		k: 0
	}];
	ag.push(...naAgua([...fundo, ...gente], t, q));
	const on = [];
	const n0 = rnd(77);
	for (let k = 0; k < 150; k++) {
		const u = n0();
		const y = 26.2 + 36 * u ** 1.5;
		const l = (1 + 7 * u) * (.5 + .9 * n0());
		const x = (n0() * 140 + t * (.7 + 1.6 * u) + 8) % 140 - 8;
		const p = [
			-1,
			-.5,
			0,
			.5,
			1
		].map((a) => [x + a * l, y + .1 * (1 + u) * Math.sin(t * 2.4 + a * 2 + k)]);
		if (k % 3) ag.push({
			p,
			c: true,
			apaga: true,
			e: .3 + .5 * u
		});
		else on.push({
			p,
			c: true,
			fino: true,
			t: k % 2 ? 5 : 1
		});
	}
	ag.push({
		p: Array.from({ length: 46 }, (_, k) => [-8 + k * 3, YW + .15 * Math.sin(k * 1.9 + t * 3)]),
		c: true,
		fino: true,
		t: 1
	});
	g.push({
		i: ag,
		ferve: 0
	});
	const zo = 1 + suave((t - 5.95) / 1.4);
	const uz = zo - 1;
	const RX = BAL.x;
	const RY = 2 * YW - BAL.y;
	const dx = (60 - RX) * uz;
	const dy = (25 - RY) * uz;
	g.push({
		i: [],
		pix: reflexo(t, q, (t - bate) * 44, RX + dx, RY + dy, zo)
	});
	g.push({
		i: on.filter((x) => "p" in x && (Math.abs(x.p[2][0] - RX) > 27 || Math.abs(x.p[2][1] - RY) > 9 || q > .4)),
		ferve: 0
	});
	const ro = [];
	for (let k = 0; k < 7; k++) {
		const s = t - bate - k * .24;
		if (s < 0 || s > 2.6) continue;
		const r = 2 + 21 * s ** .85;
		const p = roda(IX, IY, r, 46, r * .23).map(([a, b], m) => [a, b + .16 * Math.sin(m * 1.7 + t * 6)]);
		const some = s / 2.6;
		for (let m = 0; m < 46; m += 4) if (hash(m, k) > some * 1.05) ro.push({
			p: p.slice(m, m + 5),
			c: true,
			fino: some > .3,
			e: .5,
			t: some < .35 ? 3 : some < .7 ? 1 : 5
		});
	}
	g.push({ i: ro });
	const la = [];
	const topo = [
		[-8, 47],
		[31, 47],
		[35.5, 42],
		[-8, 42]
	];
	const lado = [
		[31, 47],
		[35.5, 42],
		[35.5, 46.6],
		[31, 53.4]
	];
	const fr = [
		[-8, 47],
		[31, 47],
		[31, 53.4],
		[-8, 53.4]
	];
	la.push({
		f: topo,
		k: 0
	}, {
		f: topo,
		k: .5,
		t: 0
	}, {
		f: fr,
		k: 0
	}, {
		f: fr,
		k: .22,
		t: 5
	}, {
		f: lado,
		k: 0
	}, {
		f: lado,
		k: .12,
		t: 5
	});
	for (const x of [4, 17]) la.push({
		p: [[x, 47], [x + 2.6, 42]],
		apaga: true,
		fino: true
	}, {
		p: [[x, 47], [x, 53]],
		fino: true,
		t: 5
	});
	la.push({
		p: [
			[-8, 50.2],
			[31, 50.2],
			[35.5, 44.3]
		],
		fino: true,
		t: 5
	}, {
		p: Array.from({ length: 24 }, (_, k) => [-7 + k * 1.63, k % 2 ? 48 : 49.4]),
		fino: true,
		t: 1
	});
	la.push({
		p: [
			[-8, 47],
			[31, 47],
			[35.5, 42],
			[-8, 42]
		],
		e: .6
	}, {
		p: [[31, 47], [31, 53.4]],
		e: .6
	}, {
		p: [[35.5, 42], [35.5, 46.6]],
		e: .5
	});
	la.push({
		p: Array.from({ length: 15 }, (_, k) => [-8 + k * 2.8, 53.4 + .2 * Math.sin(k * 2 + t * 3)]),
		c: true,
		t: 1
	}, {
		p: [
			[31, 53.4],
			[33.4, 50 + .2 * Math.sin(t * 3)],
			[35.5, 46.6]
		],
		c: true,
		t: 1
	});
	g.push({
		i: la,
		ferve: 0
	});
	const X = 20;
	const Y = 45.2;
	const h = 35;
	const aj = de(t, 0, .8);
	const er = de(t, .75, 1.3);
	const vi = de(t, 1.25, 1.9500000000000002) * .72 + de(t, 2.2, 3.1) * .28;
	const po = de(t, 3.75, 4.5);
	const bal = [
		[linha(t, [[0, 27.6], [.8, 30.2]]), mix(26.5, 34.4, aj)],
		[35.5, 30.6],
		[30.2, 38.9]
	];
	const bx = mix(mix(bal[0][0], bal[1][0], er), bal[2][0], po);
	const by = mix(mix(bal[0][1], bal[1][1], er), bal[2][1], po) - 1.2 * Math.sin(po * Math.PI) + (t > 2.4 && t < 3.5 ? .25 * Math.sin(t * 24) * (1 - po) : 0);
	const ang = mix(4 * Math.sin(t * 5) * (1 - er) + 142 * vi, 97, po);
	const s = .235 * h;
	const cheio = 1 - de(t, VIRA13, 2.9);
	const at = noBalde(bx, by, s, ang);
	const mE = at(-.96, .16);
	const mD = at(.4 + .5 * (1 - vi), .03);
	const joelhos = {
		le: [18, -82],
		ld: [6, -88],
		be: [40, 60],
		bd: [44, 66],
		inc: 13 + 9 * er * (1 - .35 * po),
		cab: 6 + 10 * er + 3 * Math.sin(t * .9) * po
	};
	const el = figura(X, Y, h, mistura({
		le: [-10, -4],
		ld: [14, 2],
		be: [40, 60],
		bd: [40, 60],
		inc: 6,
		cab: 6
	}, joelhos, aj), {
		...DA_TRANCA,
		rosto: 1,
		vento: .5 * sopro$2(t, 20),
		pegaE: [
			mE[0],
			mE[1],
			-1
		],
		pegaD: [
			mD[0],
			mD[1],
			-1
		]
	});
	const b = baldeM(bx, by, s, ang, {
		remendo: true,
		agua: cheio > .1 ? 1 : 0,
		t
	});
	const qu = [];
	const bo = noBalde(bx, by, s, ang)(ang > 90 ? .75 : 1, 1);
	const T0 = VIRA13;
	const T1 = 2.95;
	const pt = (u) => [mix(bo[0], IX, u), bo[1] + (IY - bo[1]) * (.12 * u + .88 * u * u)];
	const uDe = (s2) => cl(s2 / .3799999999999999);
	if (t > T0 && t < 3.45) {
		const u1 = uDe(t - T0);
		const u0 = t > T1 ? uDe(t - T1) : 0;
		if (u1 > u0) {
			const w = 2 * (1 - .6 * de(t, 2.2, T1));
			const p = Array.from({ length: 11 }, (_, k) => {
				const u = mix(u0, u1, k / 10);
				return [...pt(u), w * (1 - .42 * u) * (1 + .2 * Math.sin(u * 11 - t * 30)) * (u0 > 0 ? Math.min(1, .12 + k * .16) : 1)];
			});
			qu.push({
				f: tubo(p)(.5),
				k: 0
			}, {
				f: tubo(p)(0),
				k: .3,
				t: 5
			});
			for (const m of w > 1.3 ? [
				-.95,
				-.5,
				-.05,
				.45,
				.95
			] : [-.95, .95]) qu.push({
				p: p.map(([a, c, d], k) => [a + m * d + .12 * Math.sin(k * 2 + t * 26 + m * 9), c]),
				c: true,
				fino: m !== -.95 && m !== .95,
				e: .34,
				t: m === -.5 ? 1 : 3
			});
			for (let k = 0; k < 8; k++) {
				const u = mix(u0, u1, (t * 2.3 + hash(k, 21)) % 1);
				const [a, c] = pt(u);
				qu.push({
					dot: [
						a + (hash(k, 22) - .5) * (3 + 5 * u),
						c + 1.4 * (hash(k, 23) - .3),
						.26
					],
					t: 3
				});
			}
		}
	}
	for (let k = 0; k < 9; k++) {
		const s2 = t - 3 - k * .13 * (1 + .1 * k);
		if (s2 < 0 || po > .4) continue;
		const u = uDe(s2);
		if (u < 1) qu.push({
			p: [pt(Math.max(0, u - .07)), pt(u)].map(([a, c]) => [mix(bo[0], a, .35), c]),
			e: .4,
			t: 3
		});
	}
	if (t > bate && t < 3.4000000000000004) {
		const f = 1 - de(t, 2.5, 3.4000000000000004);
		for (let k = 0; k < 22; k++) {
			const u = (t * 2 + hash(k, 1)) % 1;
			const vx = (hash(k, 2) - .5) * 15;
			const v = 13 * (.4 + .6 * hash(k, 3)) * (.5 + .5 * f);
			const a = (w) => [IX + vx * w, IY - 4 * v * .5 * w * (1 - w)];
			qu.push(k % 3 ? {
				p: [a(Math.max(0, u - .12)), a(u)],
				fino: k % 2 > 0,
				e: .42,
				t: 3
			} : {
				dot: [...a(u), .3],
				t: 3
			});
		}
		qu.push({
			p: roda(IX, IY, 3.4, 16, .95),
			e: .6,
			t: 3
		}, {
			f: roda(IX, IY, 2.6, 12, .7),
			k: .8,
			t: 3
		});
	}
	g.push({
		i: [
			...el,
			...b,
			...dedos(mE, ang - 95, h),
			...dedos(mD, ang + 170, h)
		],
		ferve: 2
	}, { i: qu });
	const sobe = [RX + (BAL.x - RX) * zo + dx, RY + (BAL.y - RY) * zo + dy];
	if (zo > 1.001) {
		for (const x of g) if (!x.pix) {
			x.esc = [
				zo,
				RX,
				RY
			];
			x.dx = dx;
			x.dy = dy;
		}
	}
	return {
		g,
		dia: 1,
		escuro: 0,
		b: sobe[1] > -30 ? [{
			w: HISTORIA3_BALAO2,
			x: sobe[0],
			y: sobe[1] + .12 * Math.sin(t * 1.4),
			tx: sobe[0] + BAL.tx - BAL.x,
			ty: sobe[1] + BAL.ty - BAL.y,
			s: BAL.s,
			livre: true
		}] : []
	};
};
const aFilaNoMuro = () => {
	const R = new Risco({
		...emTorno(-16, 138, 50, -11, 78),
		yaw: -1
	});
	R.dia = true;
	const fi = [];
	for (let k = 0; k < 8; k++) {
		const h = 21 - k * 1.62;
		const x = 9 + k * 7.4 - k * k * .16;
		fi.push(...comBalde(x, 55.6 - k * 1.55, h, k * 1.3, -1, FILA$1[[
			4,
			6,
			3,
			0,
			5,
			1,
			7,
			2
		][k]], {
			rem: k === 3,
			cab: 8
		}));
	}
	return {
		g: [
			{
				i: nuvens(40),
				ferve: 0,
				t: 0
			},
			...casaNoSol(R),
			{
				i: fi,
				ferve: 0
			}
		],
		dia: .8
	};
};
// src/ui/conto/baldes5.ts
const longe7 = (t, y) => {
	const o = [];
	const se = [
		[-8, y - 5],
		[10, y - 8],
		[26, y - 5.4],
		[44, y - 8.6],
		[62, y - 6],
		[80, y - 9],
		[128, y - 6],
		[128, y + 2],
		[-8, y + 2]
	];
	o.push({
		f: se,
		k: 0
	}, {
		f: se,
		k: .14,
		t: 4
	}, {
		p: se.slice(0, 7),
		c: true,
		fino: true,
		t: 5
	});
	const pr = [
		[-8, y],
		[128, y],
		[128, 66],
		[-8, 66]
	];
	o.push({
		f: pr,
		k: 0
	}, {
		f: pr,
		k: .22,
		t: 5
	}, {
		p: [[-8, y], [128, y]],
		e: .4,
		t: 1
	}, {
		p: Array.from({ length: 74 }, (_, k) => [-8 + k * 1.86, y + (k % 2 ? .8 : 2)]),
		fino: true,
		t: 5
	});
	for (const [x, h, l] of [
		[
			4,
			9,
			1
		],
		[
			19,
			8.6,
			1
		],
		[
			27,
			9.2,
			-1
		],
		[
			41,
			8.8,
			1
		]
	]) o.push(...noTom([...figura(x, y + .4, h, {
		...EM_PE,
		cab: l * 6
	}, {
		...POVO$1[Math.round(x) % 4],
		rosto: l,
		vento: sopro$2(t, x)
	}), ...baldeM(x - l * 3, y - .4, 1.9, 0, { agua: 1 })], 5));
	return o;
};
const parede = (x, y, inclina, passo, sd) => {
	const o = [];
	const by = (a) => y + (a - x) * inclina;
	const la = [
		[x, y],
		[x, -40],
		[x - 6, -40],
		[x - 6, y - 3]
	];
	const fa = [
		[x, y],
		[x, -40],
		[130, -40],
		[130, by(130)]
	];
	o.push({
		f: la,
		k: 0
	}, {
		f: la,
		k: .1,
		t: 5
	}, {
		p: [
			[x - 6, -40],
			[x - 6, y - 3],
			[x, y]
		],
		e: .5
	}, {
		f: fa,
		k: 0
	}, {
		f: fa,
		k: .5,
		t: 0
	});
	const q = rnd(sd);
	for (let k = 0; k < 13; k++) {
		const f = (a, m) => by(a) - m * passo * (1 + (a - x) / 80 * .12);
		if (f(x, k) < -12 && f(130, k) < -12) break;
		if (k) o.push({
			p: [[x, f(x, k)], [130, f(130, k)]],
			apaga: true,
			fino: true
		});
		for (let a = x + (k % 2 ? .55 : .15) * passo * 2.1; a < 130; a += passo * (1.8 + .7 * q())) {
			o.push({
				p: [[a, f(a, k)], [a, f(a, k + 1)]],
				apaga: true,
				fino: true
			});
			if (q() < .4) {
				const b = a - passo * (.5 + q());
				o.push({
					p: [[b, f(b, k + .4)], [b + 1.5, f(b, k + .46)]],
					apaga: true,
					fino: true
				});
			}
		}
	}
	o.push({
		p: [
			[x, -40],
			[x, y],
			[130, by(130)]
		],
		e: .9
	});
	return o;
};
const chao7 = (y, sd) => {
	const o = [];
	const q = rnd(sd);
	for (let k = 0; k < 34; k++) {
		const u = q();
		const a = q() * 136 - 8;
		const b = y + 1 + (60 - y) * u;
		const l = .5 + 1.5 * u;
		if (k % 3) o.push({
			p: [[a, b], [a + 3 * l, b + .1]],
			fino: true,
			t: k % 2 ? 5 : 4
		});
		else {
			const f = [
				[a - l, b],
				[a - .5 * l, b - .8 * l],
				[a + .6 * l, b - .7 * l],
				[a + l, b]
			];
			o.push({
				f,
				k: 0
			}, {
				f,
				k: .5,
				t: 5
			}, {
				p: f,
				fino: true,
				t: 1
			});
		}
	}
	return o;
};
const T7$1 = {
	toca: 1.1,
	tira: 1.3,
	volta: 2.2,
	palma: 3.2,
	vira: 3.9,
	mostra: 4.4
};
const aPedraFria = (t) => {
	const g = [{
		i: nuvens(t + 44),
		ferve: 3,
		t: 0
	}, {
		i: longe7(t, 33),
		ferve: 3
	}];
	const pa = parede(50, 45, .055, 9.4, 71);
	const PX = 87;
	const PY = 7;
	const pi = roda(PX, PY, 10.4, 32, 10.8);
	pa.push({
		f: pi,
		k: 0
	}, {
		p: pi,
		e: .8
	}, {
		p: roda(88, 7.7, 8.8, 26, 9.2).slice(3, 13),
		c: true,
		fino: true,
		t: 5
	}, {
		p: roda(PX, PY, 11.6, 32, 12).slice(9, 24),
		c: true,
		apaga: true,
		fino: true
	});
	const ra = [
		[119, -14],
		[116.6, -4],
		[118.4, 4],
		[114.6, 12],
		[116.2, 21],
		[112.8, 30],
		[114.6, 39],
		[113.4, 48.6]
	];
	pa.push({
		p: ra,
		apaga: true,
		e: 1.7
	}, {
		p: ra.map(([x, y]) => [x + 1, y]),
		fino: true,
		t: 3
	}, {
		p: [
			[118.4, 4],
			[122, 8],
			[123, 13]
		],
		apaga: true,
		e: .8
	}, {
		p: [
			[116.2, 21],
			[120, 25],
			[120.6, 30]
		],
		apaga: true,
		e: .8
	});
	const ni = [];
	const bo = [
		[79.4, 12.6],
		[80.2, 15.6],
		[83.4, 17.4],
		[PX, 17.8],
		[90.8, 17.3],
		[93.8, 15.4],
		[94.6, 12.6],
		[91, 13.200000000000001],
		[PX, 13.5],
		[83, 13.200000000000001]
	];
	const vv = Math.sin(t * 5.1) * .6 + Math.sin(t * 8.3 + 1) * .35;
	ni.push(...passaro(86.4, 14.200000000000001, 6.4, -1, 0, 0, t), {
		f: bo,
		k: 0
	}, {
		f: bo,
		k: .46,
		t: 1
	});
	const q = rnd(717);
	for (let k = 0; k < 54; k++) {
		const u = q() * 2 - 1;
		const x = PX + u * 7;
		const y = 13 + 3.4 * q() * Math.sqrt(1 - u * u * .8);
		const l = 1.8 + 2.4 * q();
		const a = (q() - .5) * .9;
		ni.push({
			p: [
				[x - l * Math.cos(a), y - l * Math.sin(a) * .6],
				[x, y + .4],
				[x + l * Math.cos(a), y + l * Math.sin(a) * .6]
			],
			c: true,
			fino: k % 4 > 0,
			e: .4,
			apaga: k % 5 === 0,
			t: k % 3 ? 3 : 1
		});
	}
	for (let k = 0; k < 17; k++) {
		const u = k / 16 * 2 - 1;
		const x = PX + u * 7.8;
		const y = 13 + 2.4 * (1 - u * u);
		const l = 2.6 + 2.6 * hash(k, 3);
		const s = vv * (.6 + .9 * hash(k, 4)) + u * 1.5;
		const cima = k % 3 > 0 ? -1 : .8;
		ni.push({
			p: [
				[x, y],
				[x + s * .4, y + cima * l * .5],
				[x + s * 1.5, y + cima * l * (cima > 0 ? .9 : .8)]
			],
			c: true,
			fino: k % 2 > 0,
			e: .36,
			t: 3
		});
	}
	g.push({
		i: pa,
		ferve: 0
	}, {
		i: chao7(44, 73),
		ferve: 0
	}, {
		i: ni,
		ferve: 3
	});
	{
		const u = cl((t - 2.5) / 2.6);
		if (u > 0 && u < 1) {
			const x = 80 - 9 * u + 2.4 * Math.sin(u * 13);
			const y = 16.4 + 34 * u;
			const a = .9 * Math.sin(u * 13 + 1);
			g.push({ i: [{
				p: [[x - 1.6 * Math.cos(a), y - 1.2 * Math.sin(a)], [x + 1.6 * Math.cos(a), y + 1.2 * Math.sin(a)]],
				e: .4,
				t: 3
			}] });
		}
	}
	const h = 35;
	const Y = 55.4;
	const X = mix(42, 72, linha(t, [[-.5, -.1], [1, 1]]));
	const anda2 = 1 - de(t, .75, 1);
	const enc = de(t, T7$1.toca - .24, T7$1.toca) * (1 - de(t, T7$1.tira - .04, T7$1.tira + .12));
	const enc2 = de(t, T7$1.volta - .5, T7$1.volta);
	const sai = de(t, 2.85, T7$1.palma);
	const sus = de(t, T7$1.tira - .04, T7$1.tira + .1) * (1 - de(t, 1.7, 2.1));
	const vira = de(t, T7$1.vira, T7$1.vira + .16);
	const mos = de(t, T7$1.vira + .12, T7$1.mostra);
	const pr = [X + .245 * h, Y - .765 * h];
	const jt = [X + .03 * h, Y - .6 * h + .35 * Math.sin(t * 34) * sus];
	const ol = [X + .215 * h, Y - .75 * h];
	let m = [X + .05 * h, Y - .42 * h].map((c, k) => mix(c, pr[k], enc));
	if (t > T7$1.toca) m = jt.map((c, k) => mix(pr[k], c, de(t, T7$1.tira - .04, T7$1.tira + .1)));
	if (t > 1.7) m = jt.map((c, k) => mix(c, pr[k], enc2));
	if (t > 2.85) m = pr.map((c, k) => mix(c, ol[k], sai) - (k ? 0 : 2.2 * Math.sin(sai * Math.PI)));
	if (enc > .9 || enc2 > .95 && sai < .05) g.push({ i: [{
		f: roda(pr[0] + 1.1, pr[1] + 1.2, 1.9, 14, 1.3),
		k: .7,
		x: true
	}] });
	const parado = {
		le: [-9, -4],
		ld: [11, 3],
		be: [-8, 10],
		bd: [12, 20],
		inc: 4 + 5 * (enc + enc2 * (1 - sai)) - 13 * sus,
		cab: -4 * (1 - sai) + 9 * sai * (1 - vira) + 8 * sus
	};
	let f;
	if (vira < .5) f = figura(X, Y, h, mistura(parado, andando(X * .24, 1), anda2), {
		...DA_MANTA,
		rosto: 1,
		vento: .3 * sopro$2(t, X) - .2 * anda2,
		pasmo: .9 * sus,
		aberta: t > .9,
		pegaE: [
			m[0],
			m[1],
			-1
		]
	});
	else {
		const a = mix(.12, .24, mos);
		const b = mix(.62, .75, mos) + .006 * Math.sin(t * 5);
		f = figura(X, Y, h, {
			le: [-11, -4],
			ld: [9, 4],
			be: [0, 0],
			bd: [0, 0],
			inc: -4,
			cab: -2
		}, {
			...DA_MANTA,
			rosto: t < T7$1.vira + .24 ? 0 : -1,
			vento: .3 * sopro$2(t, X),
			pasmo: .3,
			aberta: true,
			pegaE: [
				X - (a + .05) * h,
				Y - b * h,
				1
			],
			pegaD: [
				X + a * h,
				Y - b * h,
				-1
			]
		});
	}
	const fi = [];
	[
		[
			-1,
			45,
			27,
			FILA$1[3],
			false
		],
		[
			11,
			47.4,
			27.5,
			FILA$1[5],
			false
		],
		[
			33.5,
			46.6,
			27.5,
			FILA$1[1],
			false
		],
		[
			22.5,
			51.6,
			31,
			DA_TRANCA,
			true
		]
	].forEach(([x, y, hh, r, rem], n) => {
		const a = de(t, T7$1.tira + .05 + .05 * n, T7$1.tira + .3 + .05 * n) * (1 - de(t, 1.9, 2.5));
		const e = de(t, T7$1.mostra + .05 * n, T7$1.mostra + .5 + .05 * n);
		const bx = x - .33 * hh;
		fi.push({
			f: roda(x + .08 * hh, y, .18 * hh, 12, .028 * hh),
			k: .7,
			x: true
		}, ...rem ? [] : baldeM(bx, y - .11 * hh, .235 * hh, 0, {
			agua: 1,
			t: t + n
		}));
		fi.push(...figura(x - 1.6 * a, y, hh, {
			...EM_PE,
			le: [-9 - 7 * a, -4],
			ld: [10, 3],
			inc: 5 - 11 * a + 2 * e,
			cab: 4 * Math.sin(t * .9 + n * 2),
			be: [-14, -4],
			bd: [14 + 30 * a, 24 + 80 * a]
		}, {
			...r,
			rosto: 1,
			vento: .5 * sopro$2(t, x),
			pasmo: Math.max(.9 * a, .6 * e),
			...rem ? { pegaE: [
				x + .075 * hh - 1.6 * a,
				y - .425 * hh,
				-1
			] } : {}
		}));
		if (rem) {
			const m = [x + .075 * hh - 1.6 * a, y - .425 * hh];
			fi.push(...baldeM(m[0], m[1] + .263 * hh, .235 * hh, 3 * a, {
				agua: 1,
				alca: 1,
				remendo: true,
				t
			}), ...dedos(m, 0, hh));
		}
		if (n === 3) {
			const c = figura(x + 11.5 - 1.4 * a, y + 1.6, 20.5, {
				...EM_PE,
				inc: 3 - 6 * a,
				cab: -8,
				bd: [16, 30]
			}, {
				...A_CRIANCA,
				cabeca: 1.12,
				rosto: 1,
				vento: .5 * sopro$2(t, x),
				pasmo: .6 * e
			});
			fi.push(...c);
		}
	});
	g.push({
		i: fi,
		ferve: 3
	}, {
		i: [{
			f: roda(X + .06 * h, Y, .2 * h, 14, .028 * h),
			k: .7,
			x: true
		}, ...f],
		ferve: 2
	}, { i: graosNoAr(t, 36, 5, 31) });
	return {
		g,
		dia: .95
	};
};
const T8$1 = {
	chega: 1.9,
	balde: 2.2,
	estica: 2.5,
	dedos: 2.6,
	ri: 3.2,
	para: 3.4,
	pousa: 4.6
};
const RACHA8 = [
	[85, -16],
	[81.4, -7],
	[84, 1],
	[79.6, 9],
	[81.8, 16],
	[78.2, 22],
	[80, 28],
	[77.8, 34],
	[79.4, 41],
	[76.6, 48],
	[78.6, 55],
	[77.4, 61.5]
];
const na8 = (y) => {
	for (let k = 1; k < RACHA8.length; k++) if (y <= RACHA8[k][1]) return mix(RACHA8[k - 1][0], RACHA8[k][0], cl((y - RACHA8[k - 1][1]) / (RACHA8[k][1] - RACHA8[k - 1][1])));
	return RACHA8[RACHA8.length - 1][0];
};
const aMaoNaLuz = (t) => {
	const g = [{
		i: nuvens(t + 52),
		ferve: 3,
		t: 0
	}, {
		i: longe7(t, 30),
		ferve: 3
	}];
	const at = [];
	for (const [x, y, h, r] of [[
		3,
		44,
		32,
		FILA$1[3]
	], [
		47,
		42.6,
		31,
		FILA$1[1]
	]]) at.push(...baldeM(x - .32 * h, y - .11 * h, .235 * h, 0, {
		agua: 1,
		t
	}), ...figura(x, y, h, {
		...EM_PE,
		inc: 3,
		cab: 3 + 3 * Math.sin(t + x)
	}, {
		...r,
		rosto: 1,
		vento: .5 * sopro$2(t, x),
		pasmo: .7 * de(t, 2.4 + x * .01, 2.9 + x * .01)
	}));
	g.push({
		i: noTom(at, 1),
		ferve: 3
	});
	const pa = parede(59, 54, .07, 14, 83);
	pa.push({
		p: RACHA8,
		apaga: true,
		e: 3.1
	}, {
		p: RACHA8.map(([x, y]) => [x + 1.9, y]),
		fino: true,
		t: 3
	}, {
		p: RACHA8.map(([x, y]) => [x - 1.7, y]),
		fino: true,
		t: 1
	});
	for (const [k, l, s] of [
		[
			2,
			1,
			1
		],
		[
			5,
			1,
			.8
		],
		[
			8,
			1,
			1.1
		],
		[
			4,
			-1,
			.7
		]
	]) {
		const [x, y] = RACHA8[k];
		pa.push({
			p: [
				[x, y],
				[x + l * 5 * s, y + 3 * s],
				[x + l * 7.4 * s, y + 8 * s],
				[x + l * 11 * s, y + 10 * s]
			],
			apaga: true,
			e: 1.1
		});
	}
	pa.push({
		f: roda(108, -4, 15, 34, 15.6),
		k: 0
	}, {
		p: roda(108, -4, 15, 34, 15.6),
		e: .9
	});
	g.push({
		i: pa,
		ferve: 0
	}, {
		i: chao7(55, 88),
		ferve: 0
	});
	const hc = 52;
	const est = de(t, 1.15, T8$1.chega);
	const ri = de(t, T8$1.ri - .1, T8$1.ri + .25);
	const XC = mix(58, 64.4, de(t, .4, 1.6));
	const YC = 68;
	const HX = 77.4;
	const HY = 34.4 + .5 * Math.sin(t * 2.6) * ri;
	const mc = [mix(XC + 4, HX, est), mix(47, HY + .6, est)];
	const lz = [];
	const cab = -5 + 19.2 * (t - .3);
	for (let k = 0; k < 40; k++) {
		const y = cab - k * 3.9 - .7 * Math.sin(k * 2.7);
		if (y < -11 || y > 60 || t < .3) continue;
		const ab = est > .9 ? Math.exp(-(((y - HY) / 4.6) ** 2)) : 0;
		const x = na8(y) + ((k % 3 - 1) * 2.1 - .2) * ab;
		lz.push({
			dot: [
				x,
				y,
				(k === 0 ? .95 : .62 + .26 * hash(k, 3)) * (.88 + .12 * Math.sin(t * 8 + k * 2))
			],
			t: 7
		});
	}
	g.push({ i: lz });
	const h = 64;
	const YM = 63.4;
	const solta = de(t, 1.9, 2.02);
	const es = de(t, 2.05, T8$1.estica + .35);
	const pou = de(t, T8$1.para + .5, T8$1.pousa);
	const cai = cl((t - 1.95) / (T8$1.balde - 1.95)) ** 2;
	const XM = 22 + 11.5 * de(t, 1.95, 2.8) + 13 * de(t, T8$1.para + .3, T8$1.pousa - .1);
	const s = .235 * h * .94;
	const bAlto = [XM + .075 * h, YM - .425 * h];
	const by = mix(52.03411200000001, YM - .5 * s - .4, cai);
	const bx = t < 1.95 ? bAlto[0] : 26.8;
	const bate = t > T8$1.balde ? Math.exp(-(t - T8$1.balde) * 5) : 0;
	const ombro = [XC - .1 * hc, YC - .69 * hc];
	const ar = [XC - 12 + .35 * Math.sin(t * 13) * (1 - pou), YC - .8 * hc];
	const mw = [0, 1].map((k) => mix(mix(bAlto[k], ar[k], es), ombro[k], pou));
	const mu = figura(XM, YM, h, {
		le: [mix(-6, -30, es) + 12 * pou, mix(-3, -20, es) + 8 * pou],
		ld: [mix(8, 26, es) - 10 * pou, mix(4, -2, es)],
		be: [0, 0],
		bd: [mix(14, 40, es * (1 - pou)) - 24 * pou, mix(20, 70, es * (1 - pou)) - 26 * pou],
		inc: mix(3, 21, es) - 11 * pou,
		cab: mix(3, -8, es) + 12 * pou
	}, {
		...DA_TRANCA,
		rosto: 1,
		vento: .4 * sopro$2(t, 20) - .5 * Math.sin(es * Math.PI),
		pasmo: es * (1 - de(t, T8$1.para, T8$1.para + .5)),
		pegaE: [
			mw[0],
			mw[1],
			-1
		]
	});
	const bal = [...poca$1(29, 65, 11, de(t, T8$1.balde, 3.4), t), ...baldeM(bx, by - 1.5 * bate * Math.abs(Math.sin((t - T8$1.balde) * 16)), s, 7 * bate * Math.sin((t - T8$1.balde) * 20), {
		remendo: true,
		agua: 1,
		alca: 1 - cai,
		t: t * (1 + 2 * bate)
	})];
	const sal = [];
	if (bate > .03) for (let k = 0; k < 16; k++) {
		const u = (t - T8$1.balde) / (.4 + .3 * hash(k, 1));
		if (u > 1) continue;
		const vx = (hash(k, 2) - .5) * 26;
		const v = 13 + 12 * hash(k, 3);
		const a = (w) => [bx + vx * w * .7, by - .55 * s - v * 4 * w * (1 - w) * .6 + 12 * w * w];
		sal.push({
			p: [a(Math.max(0, u - .1)), a(u)],
			e: .6,
			t: 3
		});
	}
	const pc = {
		le: [-8 - 6 * est, -6],
		ld: [10 + 4 * est, 2],
		be: [0, 0],
		bd: [8 - 14 * ri, 14 + 10 * ri],
		inc: 3 + 8 * est - 3 * ri,
		cab: mix(-10, -3, est) - 5 * ri + 3 * Math.sin(t * 9) * ri * .6
	};
	const cr = figura(XC, YC - .5 * Math.abs(Math.sin(t * 9)) * ri, hc, pc, {
		...A_CRIANCA,
		cabeca: 1.12,
		rosto: 1,
		vento: .4 * sopro$2(t, 60),
		aberta: true,
		ri,
		pasmo: .6 * de(t, .4, .9) * (1 - ri),
		pegaE: [
			mc[0],
			mc[1],
			1
		]
	});
	const gm = {
		i: [
			...mu,
			...bal,
			...solta < .5 ? dedos(bAlto, 0, h) : []
		],
		ferve: 2
	};
	if (pou > .3) g.push({
		i: cr,
		ferve: 2
	}, gm, { i: sal });
	else g.push(gm, { i: sal }, {
		i: cr,
		ferve: 2
	});
	if (est > .9) g.push({ i: lz.flatMap((v) => "dot" in v && Math.abs(v.dot[1] - HY - 1) < 4.6 ? [{
		dot: [
			v.dot[0] + .4,
			v.dot[1],
			v.dot[2] * .72
		],
		t: 7
	}] : []) });
	return {
		g,
		dia: .85
	};
};
const T11$1 = {
	balao: .4,
	entra: .8,
	para: 2.2,
	palma: 2.9,
	vira: 3.6,
	boca: 4.2
};
const conversa$1 = (x, y, h, l, r, t, n, cala = 0) => {
	const fala = Math.max(0, Math.sin(t * 1.6 + n * 2.1)) ** 2 * (1 - cala);
	const d = l === 0 || l === 2 ? n % 2 ? 1 : -1 : l;
	const br = [d * mix(14, 50, fala), d * mix(10, 108 + 14 * Math.sin(t * 8 + n), fala)];
	const p = {
		...EM_PE,
		inc: d * 2,
		cab: d * (3 + 5 * Math.sin(t * 2.3 + n)),
		...d > 0 ? { bd: br } : { be: br }
	};
	return [{
		f: roda(x + .08 * h, y, .17 * h, 12, .03 * h),
		k: .6,
		x: true
	}, ...figura(x, y, h, p, {
		...r,
		rosto: l,
		vento: .5 * sopro$2(t, x),
		ri: 0,
		pasmo: .45 * fala
	})];
};
const deCostas = (r) => ({
	...r,
	barba: false
});
const naPraca11 = (t) => {
	const extra = [
		[
			-7.6,
			13.4,
			1
		],
		[
			-6.6,
			14.2,
			-1
		],
		[
			-6.9,
			12.6,
			-1
		],
		[
			-3.2,
			18.4,
			1
		],
		[
			-2.1,
			18.8,
			-1
		],
		[
			-2.6,
			17.6,
			2
		],
		[
			4,
			17,
			1
		],
		[
			5,
			17.4,
			-1
		],
		[
			4.5,
			16.2,
			2
		],
		[
			8,
			11.6,
			1
		],
		[
			8.9,
			12.1,
			-1
		]
	].map(([x, z, l], n) => ({
		x,
		z,
		h: 1.62 + .14 * hash(n, 4),
		p: {
			...EM_PE,
			cab: 5 * Math.sin(t * 2 + n),
			bd: [20 + 22 * Math.sin(t * 1.7 + n), 50 + 40 * Math.sin(t * 1.7 + n)]
		},
		r: {
			...POVO$1[n % 4],
			rosto: l
		}
	}));
	const c = cidadeDia(t + 120, {
		p: [
			.6,
			6.4,
			-14
		],
		yaw: .5,
		pitch: -6,
		f: 68
	}, {
		extra,
		so: true,
		semMesa: true,
		semFumaca: true,
		casa: () => [],
		ceu: nuvens(t + 90)
	}).cena;
	const ge = [];
	const bota = (y, i) => ge.push({
		y,
		i
	});
	const abre = de(t, 1.35, 2.15);
	const ouve = de(t, T11$1.vira + .3, T11$1.boca);
	bota(56.4, conversa$1(13, 56.4, 33, 1, FILA$1[7], t, 1, .4 * ouve));
	bota(50.4, conversa$1(26 - 1.5 * abre, 50.4, 30, 0, FILA$1[3], t, 2, .4 * ouve));
	bota(51, conversa$1(39 - 2 * abre, 51, 30, -1, FILA$1[2], t, 3, abre * .7));
	bota(57.4, conversa$1(47 - 13 * abre, 57.4, 33.5, abre > .5 ? 1 : -1, deCostas(FILA$1[6]), t, 5, .2));
	bota(42, conversa$1(85, 42.6, 23, 1, POVO$1[2], t, 6));
	bota(41.4, conversa$1(92.5, 41.4, 22.5, 0, FILA$1[8], t, 7));
	bota(44.6, conversa$1(100 + 1.5 * de(t, 2.6, 3.2), 44.6, 23, -1, POVO$1[0], t, 9));
	const h = 34;
	const Y = 55.4;
	const passo = .36;
	const chega = (de0, ate, t0, t1) => {
		const v = cl((t - t0) / (t1 - t0));
		return mix(de0, ate, v < .86 ? v * 1.075 : 1 - (1 - v) ** 2 * (.0755 / .0196));
	};
	const X = chega(130, 66, .35, T11$1.para);
	const an = 1 - de(t, T11$1.para - .25, T11$1.para + .05);
	const pal = de(t, T11$1.palma - .35, T11$1.palma) * (1 - de(t, T11$1.vira - .12, T11$1.vira + .12));
	const vir = t > T11$1.vira;
	const fala = de(t, T11$1.boca - .2, T11$1.boca);
	const pManta = mistura({
		...EM_PE,
		bd: [12, 18],
		inc: 2,
		cab: 3 + 10 * pal
	}, andando(X / (passo * h) * (Math.PI / 2), 1), an);
	if (!vir) {
		const f = [...comBalde(X, Y, h, 0, 1, { ...DA_MANTA }, {
			pose: pManta,
			t,
			vento: .1
		})];
		if (pal > .02) {
			const mm = [X + .215 * h, Y - mix(.45, .735, pal) * h];
			const mb = [X + .075 * h, Y - .425 * h];
			const sb = .235 * h;
			f.length = 0;
			f.push(...figura(X, Y, h, pManta, {
				...DA_MANTA,
				rosto: 1,
				vento: .1,
				aberta: true,
				pegaE: [
					mb[0],
					mb[1],
					-1
				],
				pegaD: [
					mm[0],
					mm[1],
					-1
				]
			}), ...baldeM(mb[0], mb[1] + 1.12 * sb, sb, 0, {
				agua: 1,
				alca: 1,
				t
			}), ...dedos(mb, 0, h));
		}
		bota(Y, espelha(f, X));
	} else {
		const ge2 = Math.sin(t * 6) * fala;
		const mb = [X - .17 * h, Y - .425 * h];
		const sb = .235 * h;
		bota(Y, [
			...figura(X, Y, h, {
				...EM_PE,
				inc: 3 + 1.5 * ge2,
				cab: 2 + 2 * ge2,
				bd: [mix(14, 42, fala), mix(18, 104 + 12 * ge2, fala)]
			}, {
				...DA_MANTA,
				rosto: 1,
				vento: .1,
				pasmo: fala * (.5 + .4 * Math.sin(t * 13)),
				pegaE: [
					mb[0],
					mb[1],
					1
				]
			}),
			...baldeM(mb[0], mb[1] + 1.12 * sb, sb, 0, {
				agua: 1,
				alca: 1,
				t
			}),
			...dedos(mb, 0, h)
		]);
	}
	const X2 = chega(150, 92, 1.55, 3.45);
	const an2 = 1 - de(t, 3.2, 3.5);
	bota(56, comBalde(X2, 56, 33, 0, -1, {
		...FILA$1[1],
		pasmo: .7 * de(t, T11$1.boca + .2, T11$1.boca + .6)
	}, {
		pose: mistura({
			...EM_PE,
			inc: 3,
			cab: 2
		}, andando(X2 / (passo * 33) * (Math.PI / 2), 1), an2),
		t,
		vento: .1
	}));
	for (const [x0, t0, hh, y, n] of [[
		134,
		.1,
		25,
		45.4,
		8
	], [
		146,
		.4,
		24.6,
		46.4,
		5
	]]) {
		const x = x0 - (t - t0) * 19;
		if (x > -10 && x < 134) bota(y, comBalde(x, y, hh, x / (passo * hh) * (Math.PI / 2), -1, FILA$1[n], {
			t,
			cab: 6
		}));
	}
	ge.sort((a, b) => a.y - b.y);
	c.g.push({
		i: ge.flatMap((v) => v.i),
		ferve: 2
	});
	const cr = .6 + .4 * de(t, T11$1.balao, T11$1.balao + .35);
	const bx = 58;
	const by = 9 + .35 * Math.sin(t * 1.5);
	const dsc = de(t, T11$1.boca - .62, T11$1.boca);
	const boca = [X + .055 * h, Y - .885 * h];
	const fio = Array.from({ length: 13 }, (_, k) => {
		const m = k / 12;
		const sol = [66 + m * 34, by + 2 + 4.5 * m + 2.2 * m * Math.sin(m * 6 - t * 4)];
		const na = [mix(70, boca[0], m) + 4.5 * Math.sin(m * Math.PI), mix(by + 5, boca[1], m ** 1.15)];
		return [mix(sol[0], na[0], dsc), mix(sol[1], na[1], dsc)];
	});
	return {
		...c,
		dia: 1,
		b: t < T11$1.balao ? [] : [{
			w: HISTORIA3_BALAO2,
			x: bx,
			y: by,
			tx: 0,
			ty: 0,
			s: 1.72 * cr * (1 + .05 * Math.sin(cl((t - T11$1.boca) / .3) * Math.PI)),
			livre: true,
			fio
		}]
	};
};
const T12$1 = {
	ergue: .8,
	alto: 1.5,
	abaixa: 3.6,
	fim: 4.3
};
const oBaldeCheio = (t) => {
	const extra = [
		[
			-6.4,
			16,
			1
		],
		[
			-5.4,
			16.4,
			-1
		],
		[
			3,
			19,
			2
		],
		[
			3.9,
			18.6,
			2
		],
		[
			-1.6,
			22,
			1
		],
		[
			-.7,
			22.2,
			-1
		]
	].map(([x, z, l], n) => ({
		x,
		z,
		h: 1.64 + .12 * hash(n, 14),
		p: {
			...EM_PE,
			cab: 5 * Math.sin(t * 2 + n)
		},
		r: {
			...POVO$1[n % 4],
			rosto: l
		}
	}));
	const c = cidadeDia(t + 140, {
		p: [
			2.6,
			2.6,
			-6
		],
		yaw: -7,
		pitch: 3,
		f: 66
	}, {
		extra,
		so: true,
		semMesa: true,
		semFumaca: true,
		casa: () => [],
		ceu: nuvens(t + 104)
	}).cena;
	const ge = [];
	const gr = (y, i) => ({
		y,
		i
	});
	const L = [
		gr(45.4, conversa$1(87, 45.4, 27, 1, FILA$1[3], t, 2)),
		gr(44.6, conversa$1(99, 44.6, 26.6, -1, FILA$1[5], t, 4)),
		gr(48.4, conversa$1(79.5, 48.4, 28.6, 2, FILA$1[6], t, 1)),
		gr(49.4, conversa$1(92.5, 49.4, 29, 2, FILA$1[7], t, 6)),
		gr(48.6, conversa$1(105.5, 48.6, 28.6, 2, FILA$1[1], t, 3))
	];
	const xp = 121 - 31 * t;
	if (xp > -12) L.push(gr(52, comBalde(xp, 52, 32, xp / 11.52 * (Math.PI / 2), -1, FILA$1[8], {
		t,
		cab: 10
	})));
	L.sort((a, b) => a.y - b.y);
	for (const q of L) ge.push(...q.i);
	c.g.push({
		i: ge,
		ferve: 2
	});
	const h = 38;
	const X = 44;
	const Y = 55.4;
	const er = de(t, T12$1.ergue, T12$1.alto) * (1 - de(t, T12$1.abaixa, T12$1.fim));
	const s = .235 * h;
	const bx = X + mix(.2, .285, er) * h;
	const by = Y - mix(.4, .79, er) * h - .6 * Math.sin(er * Math.PI);
	const ang = 2.4 * Math.sin(t * 6.5) * (er > .05 && er < .98 ? 1 : .35);
	const at = noBalde(bx, by, s, ang);
	const mE = at(-.55, 0);
	const mD = at(.98, .3);
	const cansa = de(t, T12$1.abaixa, T12$1.fim);
	const el = figura(X, Y, h, {
		le: [-9, -4],
		ld: [12, 3],
		be: [0, 0],
		bd: [0, 0],
		inc: 3 + 3 * er + 4 * cansa,
		cab: -6 * er + 14 * cansa
	}, {
		...DA_TRANCA,
		rosto: 1,
		vento: .4 * sopro$2(t, X),
		pasmo: .35 * er,
		pegaE: [
			mE[0],
			mE[1],
			-1
		],
		pegaD: [
			mD[0],
			mD[1],
			-1
		]
	});
	const go = [];
	for (let k = 0; k < 7; k++) {
		const u = (t * 1.3 + hash(k, 61)) % 1;
		const t0 = t - u / 1.3;
		if (!(t0 > T12$1.ergue + .2 && t0 < T12$1.alto + .7) && k > 1) continue;
		const p = at([
			.9,
			-.85,
			.4,
			-.4,
			.98,
			.1,
			-.98
		][k], .96);
		const y = mix(p[1], Y, u * u);
		go.push({
			p: [[p[0], y - .6 - 1.4 * u], [p[0], y]],
			fino: k % 2 > 0,
			e: .45,
			t: 3
		});
	}
	const kx = 66;
	const ky = 56.8;
	const kh = 24.6;
	const olha = de(t, .9, 1.3);
	const kd = figura(kx, ky, kh, {
		...EM_PE,
		inc: -2,
		cab: mix(2, -3, olha) * -1 + 13 * olha * (1 - .75 * cansa),
		bd: [12, 16],
		be: [-16, -30]
	}, {
		...A_CRIANCA,
		cabeca: 1.12,
		rosto: -1,
		vento: .4 * sopro$2(t, kx)
	});
	c.g.push({
		i: [...sombraNoChao(X, Y, h * .6), ...sombraNoChao(kx, ky, kh * .6)],
		ferve: 0
	}, {
		i: [
			...el,
			...baldeM(bx, by, s, ang, {
				remendo: true,
				agua: 1,
				t: t * 1.6
			}),
			...dedos(mE, 170, h),
			...dedos(mD, 200, h),
			...go
		],
		ferve: 2
	}, {
		i: kd,
		ferve: 2
	});
	return {
		...c,
		dia: 1
	};
};
// src/ui/conto/relevo.ts
function relevo(cx, r, ms, L = {}, linha = .36) {
	const [x0, y0, x1, y1] = cx;
	const W = Math.max(2, Math.ceil((x1 - x0) * r));
	const H = Math.max(2, Math.ceil((y1 - y0) * r));
	const n = W * H;
	const Z = new Float32Array(n).fill(-1e9);
	const K = new Float32Array(n).fill(-1);
	const I = new Int16Array(n);
	const M = new Float32Array(n);
	const T = new Int8Array(n).fill(-2);
	let [lx, ly, lz] = L.l ?? [
		-.42,
		-.62,
		.66
	];
	const ll = Math.hypot(lx, ly, lz);
	lx /= ll;
	ly /= ll;
	lz /= ll;
	const hl = Math.hypot(lx, ly, lz + 1);
	const base = L.base ?? .2;
	const forca = L.forca ?? .86;
	const oco = new Set(ms.filter((m) => m.vazado).map((m) => m.id));
	for (const m of ms) {
		const nv = m.p.length;
		const nu = m.p[0].length;
		const X = new Float32Array(nv * nu);
		const Y = new Float32Array(nv * nu);
		const zz = new Float32Array(nv * nu);
		const kk = new Float32Array(nv * nu);
		for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
			const q = j * nu + i;
			const p = m.p[j][i];
			X[q] = (p[0] - x0) * r;
			Y[q] = (p[1] - y0) * r;
			zz[q] = p[2];
			const c = m.cor ? m.cor(i, j) : 1;
			if (m.cru) {
				kk[q] = c;
				continue;
			}
			const a = m.p[j][m.fecha ? (i + nu - 2) % (nu - 1) : Math.max(0, i - 1)];
			const b = m.p[j][m.fecha ? (i + 1) % (nu - 1) : Math.min(nu - 1, i + 1)];
			const d = m.p[Math.max(0, j - 1)][i];
			const e = m.p[Math.min(nv - 1, j + 1)][i];
			const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
			const vx = e[0] - d[0], vy = e[1] - d[1], vz = e[2] - d[2];
			let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
			const nl = Math.hypot(nx, ny, nz) || 1;
			const s = nz < 0 ? -1 / nl : 1 / nl;
			nx *= s;
			ny *= s;
			nz *= s;
			let v = c * (base + forca * Math.max(0, (nx * lx + ny * ly + nz * lz) * .82 + .18) * (.72 + .28 * nz));
			if (m.brilho) v += m.brilho * Math.max(0, (nx * lx + ny * ly + nz * (lz + 1)) / hl) ** 26;
			kk[q] = v;
		}
		const ml = m.mole ?? .9;
		const tri = (a, b, c) => {
			const ax = X[a], ay = Y[a], bx = X[b], by = Y[b], gx = X[c], gy = Y[c];
			const D = (bx - ax) * (gy - ay) - (gx - ax) * (by - ay);
			if (Math.abs(D) < 1e-7) return;
			const xa = Math.max(0, Math.ceil(Math.min(ax, bx, gx) - .5));
			const xb = Math.min(W - 1, Math.floor(Math.max(ax, bx, gx) - .5));
			const ya = Math.max(0, Math.ceil(Math.min(ay, by, gy) - .5));
			const yb = Math.min(H - 1, Math.floor(Math.max(ay, by, gy) - .5));
			for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) {
				const px = x + .5 - ax;
				const py = y + .5 - ay;
				const u = (px * (gy - ay) - (gx - ax) * py) / D;
				const w = ((bx - ax) * py - px * (by - ay)) / D;
				if (u < -1e-4 || w < -1e-4 || u + w > 1.0002) continue;
				const z = zz[a] + (zz[b] - zz[a]) * u + (zz[c] - zz[a]) * w;
				const q = y * W + x;
				if (z <= Z[q]) continue;
				Z[q] = z;
				K[q] = kk[a] + (kk[b] - kk[a]) * u + (kk[c] - kk[a]) * w;
				I[q] = m.id;
				M[q] = ml;
			}
		};
		for (let j = 0; j + 1 < nv; j++) for (let i = 0; i + 1 < nu; i++) {
			const q = j * nu + i;
			tri(q, q + 1, q + nu);
			tri(q + 1, q + nu + 1, q + nu);
		}
	}
	const O = new Float32Array(n);
	const viz = [];
	for (const [d, w] of [
		[.55, 1],
		[1.3, .8],
		[2.4, .5]
	]) for (let g = 0; g < 8; g++) viz.push([
		Math.round(Math.cos((g + d) * .785) * d * r),
		Math.round(Math.sin((g + d) * .785) * d * r),
		w
	]);
	for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) {
		const q = y * W + x;
		let s = 0;
		const z0 = Math.max(Z[q], x + 1 < W ? Z[q + 1] : -1e9, y + 1 < H ? Z[q + W] : -1e9);
		if (z0 < -1e8) continue;
		for (const [a, b, w] of viz) {
			const u = x + a;
			const v = y + b;
			if (u < 0 || v < 0 || u >= W || v >= H) continue;
			const d = Z[v * W + u] - z0 - .5;
			if (d > 0) s += w * Math.min(1, d / 1.6) * (d > 9 ? .5 : 1);
		}
		s = Math.min(.62, s * .065);
		O[q] = s;
		if (x + 1 < W) O[q + 1] = s;
		if (y + 1 < H) {
			O[q + W] = s;
			if (x + 1 < W) O[q + W + 1] = s;
		}
	}
	for (let q = 0; q < n; q++) if (K[q] >= 0) K[q] = Math.max(0, K[q] * (1 - (L.chapado ? 0 : O[q])));
	const e = Math.max(1, Math.round(linha * r));
	const es = Math.max(1, Math.round(L.chapado ? L.chapado * r : e * .62));
	const anel = (m) => {
		const o = [];
		for (let b = -Math.ceil(m); b <= m; b++) for (let a = -Math.ceil(m); a <= m; a++) if ((a || b) && a * a + b * b <= m * m + .5) o.push([
			a,
			b,
			b * W + a
		]);
		return o;
	};
	const A1 = anel(es);
	const m = 2 * e + 1;
	const F = new Uint8Array(n);
	const fora = anel(e).map((q) => q[2]);
	const vao = anel(2 * e).map((q) => q[2]);
	for (let y = m; y < H - m; y++) for (let x = m; x < W - m; x++) {
		const q = y * W + x;
		const z = Z[q];
		if (z < -1e8) continue;
		if (!oco.has(I[q]) && (Z[q - 1] < -1e8 || Z[q + 1] < -1e8 || Z[q - W] < -1e8 || Z[q + W] < -1e8)) {
			for (const d of fora) if (Z[q + d] < -1e8) F[q + d] = 2;
			for (const d of vao) if (Z[q + d] < -1e8 && !F[q + d]) F[q + d] = 3;
		}
		for (const [, , d] of A1) {
			const j = q + d;
			const h = Z[j] - z;
			const a = I[j];
			const b = I[q];
			if (h > (a === b ? M[j] * 1.6 : a >= 30 && b >= 30 ? 0 : a >= 20 && b >= 20 ? M[j] * 1.1 : M[j] * .32)) {
				F[q] = 1;
				break;
			}
		}
	}
	for (let q = 0; q < n; q++) if (F[q]) K[q] = F[q] === 2 ? .98 : 0;
	else if (oco.size && oco.has(I[q]) && Z[q] > -1e8) K[q] = -1;
	return {
		it: { rel: {
			x: x0,
			y: y0,
			r,
			W,
			H,
			k: K,
			t: T
		} },
		z: (x, y) => {
			const a = Math.floor((x - x0) * r);
			const b = Math.floor((y - y0) * r);
			return a < 0 || b < 0 || a >= W || b >= H ? -1e9 : Z[b * W + a];
		}
	};
}
function tubo3(ps, raio, o = {}) {
	const nu = o.nu ?? 20;
	const out = [];
	const nv = ps.length;
	let lado = o.lado ?? [
		1,
		0,
		0
	];
	for (let j = 0; j < nv; j++) {
		const a = ps[Math.max(0, j - 1)];
		const b = ps[Math.min(nv - 1, j + 1)];
		const t = [
			b[0] - a[0],
			b[1] - a[1],
			b[2] - a[2]
		];
		const tl = Math.hypot(t[0], t[1], t[2]) || 1;
		for (let k = 0; k < 3; k++) t[k] /= tl;
		const d = lado[0] * t[0] + lado[1] * t[1] + lado[2] * t[2];
		let s = [
			lado[0] - t[0] * d,
			lado[1] - t[1] * d,
			lado[2] - t[2] * d
		];
		const sl = Math.hypot(s[0], s[1], s[2]) || 1;
		s = s.map((c) => c / sl);
		lado = s;
		const f = [
			s[1] * t[2] - s[2] * t[1],
			s[2] * t[0] - s[0] * t[2],
			s[0] * t[1] - s[1] * t[0]
		];
		const u = j / (nv - 1);
		const linha = [];
		for (let i = 0; i <= nu; i++) {
			const g = i / nu * Math.PI * 2;
			const rr = raio(u) * (o.gomo ? o.gomo(u, g) : 1);
			const c = Math.cos(g) * rr;
			const e = Math.sin(g) * rr * (o.ach ?? 1);
			linha.push([
				ps[j][0] + s[0] * c + f[0] * e,
				ps[j][1] + s[1] * c + f[1] * e,
				ps[j][2] + s[2] * c + f[2] * e
			]);
		}
		out.push(linha);
	}
	return out;
}
function liso3(ps, n = 6) {
	const out = [];
	for (let i = 0; i + 1 < ps.length; i++) {
		const [a, b, c, d] = [
			ps[Math.max(0, i - 1)],
			ps[i],
			ps[i + 1],
			ps[Math.min(ps.length - 1, i + 2)]
		];
		for (let k = 0; k < n; k++) {
			const u = k / n;
			out.push(b.map((_, j) => .5 * (2 * b[j] + (c[j] - a[j]) * u + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * u * u + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * u * u * u)));
		}
	}
	out.push([...ps[ps.length - 1]]);
	return out;
}
// src/ui/conto/maoviva.ts
const G$1 = Math.PI / 180;
const BASE = [
	[
		.345,
		-.03,
		0
	],
	[
		.118,
		.03,
		.02
	],
	[
		-.115,
		0,
		.015
	],
	[
		-.335,
		-.1,
		0
	]
];
const OSSO = [
	[
		.46,
		.28,
		.2
	],
	[
		.5,
		.32,
		.21
	],
	[
		.46,
		.3,
		.21
	],
	[
		.36,
		.21,
		.18
	]
];
const GROSSO = [
	.124,
	.128,
	.121,
	.104
];
const PALMA = [
	[
		-1.06,
		0,
		.225,
		.15,
		.16
	],
	[
		-.94,
		0,
		.245,
		.175,
		.165
	],
	[
		-.8,
		.015,
		.31,
		.2,
		.17
	],
	[
		-.6,
		.02,
		.4,
		.2,
		.175
	],
	[
		-.38,
		.01,
		.45,
		.175,
		.175
	],
	[
		-.16,
		0,
		.475,
		.155,
		.165
	],
	[
		0,
		0,
		.475,
		.14,
		.15
	],
	[
		.08,
		0,
		.45,
		.1,
		.11
	],
	[
		.13,
		0,
		.38,
		.03,
		.04
	]
];
const LADOS = [
	{
		o: [
			0,
			1,
			0
		],
		u: [
			1,
			0,
			0
		],
		v: [
			0,
			0,
			-1
		]
	},
	{
		o: [
			0,
			-1,
			0
		],
		u: [
			1,
			0,
			0
		],
		v: [
			0,
			0,
			1
		]
	},
	{
		o: [
			0,
			0,
			1
		],
		u: [
			1,
			0,
			0
		],
		v: [
			0,
			1,
			0
		]
	},
	{
		o: [
			0,
			0,
			-1
		],
		u: [
			-1,
			0,
			0
		],
		v: [
			0,
			1,
			0
		]
	},
	{
		o: [
			1,
			0,
			0
		],
		u: [
			0,
			0,
			-1
		],
		v: [
			0,
			1,
			0
		]
	},
	{
		o: [
			-1,
			0,
			0
		],
		u: [
			0,
			0,
			1
		],
		v: [
			0,
			1,
			0
		]
	}
];
const vez = (m, v) => [
	0,
	1,
	2
].map((r) => m[0][r] * v[0] + m[1][r] * v[1] + m[2][r] * v[2]);
const cubo = (c, s, m) => LADOS.flatMap((l) => {
	if (vez(m, l.o)[2] < -.12) return [];
	const N = 12;
	const S = s + Math.max(.35, s * .085) / 2;
	return [{
		p: Array.from({ length: 13 }, (_, j) => Array.from({ length: 13 }, (_, i) => {
			const q = [
				0,
				1,
				2
			].map((k) => l.o[k] + l.u[k] * (-1 + 2 * i / N) + l.v[k] * (-1 + 2 * j / N));
			const d = q.map((k) => k - cl(k, -.86, .86));
			const dl = Math.hypot(d[0], d[1], d[2]) || 1;
			const w = vez(m, q.map((k, n) => cl(k, -.86, .86) + d[n] / dl * .14));
			const f = 1 / (1 - w[2] * .09);
			return [
				c[0] + w[0] * S * f,
				c[1] - w[1] * S * f,
				c[2] + w[2] * s
			];
		})),
		id: 10,
		mole: .12 * s,
		vazado: true
	}];
});
const PUNHO = [
	[
		64,
		92,
		50,
		2
	],
	[
		68,
		94,
		52,
		0
	],
	[
		72,
		96,
		54,
		-2
	],
	[
		76,
		98,
		56,
		-5
	]
];
const ABERTA = [
	[
		6,
		14,
		10,
		9
	],
	[
		2,
		10,
		8,
		1
	],
	[
		4,
		12,
		8,
		-7
	],
	[
		8,
		14,
		10,
		-17
	]
];
const POL_ABERTO = [
	[
		.62,
		-.42,
		.12
	],
	[
		.88,
		-.16,
		.16
	],
	[
		1.08,
		.08,
		.14
	]
];
const mistura3 = (a, b, u) => a.map((p, i) => p.map((c, j) => mix(c, b[i][j], u)));
const MEIA_ARESTA = .36;
const DE_LADO$1 = {
	m: junta$1(gz(40), junta$1(gy(-58), gx(-6))),
	d: giro$1(27, -32),
	p: [
		.525,
		.009,
		1.01
	],
	dedos: [
		[
			25.3,
			45.6,
			26.7,
			.9
		],
		[
			37.2,
			49.2,
			29.5,
			.3
		],
		[
			65.9,
			71,
			42.2,
			-2
		],
		[
			74.1,
			82.1,
			48.5,
			-4
		]
	],
	pol: [
		[
			.482,
			-.604,
			.508
		],
		[
			.672,
			-.54,
			.891
		],
		[
			.819,
			-.478,
			1.195
		]
	]
};
const EM_PE_M = gz(-30);
const ERGUIDA = {
	...DE_LADO$1,
	m: junta$1(EM_PE_M, DE_LADO$1.m),
	d: junta$1(EM_PE_M, DE_LADO$1.d)
};
const gira$1 = (a, b, u) => {
	const n = (v) => {
		const l = Math.hypot(v[0], v[1], v[2]) || 1;
		return v.map((c) => c / l);
	};
	const y = n(a[1].map((c, k) => mix(c, b[1][k], u)));
	const z0 = a[2].map((c, k) => mix(c, b[2][k], u));
	const d = z0[0] * y[0] + z0[1] * y[1] + z0[2] * y[2];
	const z = n(z0.map((c, k) => c - y[k] * d));
	return [
		[
			y[1] * z[2] - y[2] * z[1],
			y[2] * z[0] - y[0] * z[2],
			y[0] * z[1] - y[1] * z[0]
		],
		y,
		z
	];
};
const poeEm = (x, y, s, m, p) => {
	const q = vez(m, p);
	const f = 1 / (1 - q[2] * .09);
	return [x - q[0] * s * f, y + q[1] * s * f];
};
const ondeFica = (x, y, s, m, p) => {
	const q = vez(m, p);
	const f = 1 / (1 - q[2] * .09);
	return [x + q[0] * s * f, y - q[1] * s * f];
};
function maoViva(x, y, s, o) {
	const pr = (v) => {
		const q = vez(o.m, v);
		const f = 1 / (1 - q[2] * .09);
		return [
			x + q[0] * s * f,
			y - q[1] * s * f,
			q[2] * s
		];
	};
	const ms = [];
	const mole = .14 * s;
	const eixo = (v) => {
		const q = vez(o.m, v);
		return [
			q[0],
			-q[1],
			q[2]
		];
	};
	const membro = (ps, rs, lado, id, k = 1, ach = .94) => {
		const c = [];
		for (let i = 0; i < ps.length; i++) {
			const p = [...ps[i], rs[i]];
			if (i === 0 || i === ps.length - 1) {
				c.push(p);
				continue;
			}
			const a = [...ps[i - 1], rs[i - 1]];
			const b = [...ps[i + 1], rs[i + 1]];
			for (const u of [
				-.32,
				-.2,
				-.09,
				.09,
				.2,
				.32
			]) {
				const q = u < 0 ? a : b;
				const w = Math.abs(u);
				const f = .5 * (1 - w / .32) ** 2 * .32;
				c.push(p.map((n, j) => n + (q[j] - n) * w + (j < 3 ? ((a[j] - n) * f + (b[j] - n) * f) * .9 : 0)));
			}
		}
		const u = c[c.length - 1];
		const v = c[c.length - 2];
		const d = [
			0,
			1,
			2
		].map((j) => u[j] - v[j]);
		const dl = Math.hypot(d[0], d[1], d[2]) || 1;
		for (const g of [
			.3,
			.55,
			.75,
			.9,
			.98,
			1
		]) c.push([...[
			0,
			1,
			2
		].map((j) => u[j] + d[j] / dl * u[3] * g), u[3] * Math.sqrt(Math.max(0, 1 - g * g)) + 1e-4]);
		const w = c.map((p) => pr(p));
		const n = c.length - 1;
		ms.push({
			p: tubo3(w, (t) => c[Math.round(t * n)][3] * s, {
				nu: 22,
				ach,
				lado: eixo(lado)
			}),
			cor: () => k,
			id,
			mole,
			fecha: true,
			brilho: .05
		});
		return {
			c,
			w
		};
	};
	const pal = [];
	const tb = liso3(PALMA, 3);
	for (const [py, cx, hw, fr, dr] of tb) {
		const l = [];
		for (let i = 0; i <= 40; i++) {
			const g = i / 40 * Math.PI * 2;
			const c = Math.cos(g);
			const e = Math.sin(g);
			const px = cx + hw * Math.sign(c) * Math.abs(c) ** .72;
			let z = (e > 0 ? fr : dr) * Math.sign(e) * Math.abs(e) ** .72;
			const sobe = cl((py + .7) / .7);
			if (e > 0) z += .05 * Math.exp(-(((px - .02) / .4) ** 2)) * -1.4 * Math.exp(-(((py + .42) / .26) ** 2)) + .035 * sobe * Math.cos((px - 0) / .235 * Math.PI) ** 2 * Math.exp(-(((py + .02) / .12) ** 2));
			else z -= .03 * Math.exp(-(((py - 0) / .1) ** 2)) * Math.cos(px / .235 * Math.PI + 1.57) ** 2;
			l.push(pr([
				px,
				py - sobe * (px < 0 ? .42 : .12) * px * px,
				z
			]));
		}
		pal.push(l);
	}
	ms.push({
		p: pal,
		id: 20,
		mole,
		fecha: true,
		brilho: .05
	});
	const pulso = [
		.1,
		-.9,
		.03
	];
	membro([
		[
			-.17,
			-.86,
			.03
		],
		[
			-.31,
			-.56,
			.055
		],
		[
			-.345,
			-.26,
			.035
		]
	], [
		.13,
		.155,
		.125
	], [
		1,
		0,
		0
	], 21);
	const eD = [];
	o.dedos.forEach(([a1, a2, a3, ab], i) => {
		const p = [[
			BASE[i][0],
			BASE[i][1] - .12,
			BASE[i][2]
		], BASE[i]];
		let g = 0;
		[
			a1,
			a2,
			a3
		].forEach((d, k) => {
			g += d;
			const c = p[k + 1];
			const l = OSSO[i][k] - (k === 2 ? GROSSO[i] * .55 : 0);
			p.push([
				c[0] + Math.sin(ab * G$1) * Math.cos(g * G$1) * l,
				c[1] + Math.cos(g * G$1) * Math.cos(ab * G$1) * l,
				c[2] + Math.sin(g * G$1) * l
			]);
		});
		const r = GROSSO[i];
		const q = membro(p, [
			r * 1.12,
			r * 1.16,
			r * 1.03,
			r * .93,
			r * .82
		], [
			Math.cos(ab * G$1),
			-Math.sin(ab * G$1),
			0
		], 30 + i);
		eD.push({
			...q,
			d: i
		});
	});
	{
		const [a, b, c] = o.pol;
		const v1 = [
			0,
			1,
			2
		].map((k) => b[k] - a[k]);
		const v2 = [
			0,
			1,
			2
		].map((k) => c[k] - b[k]);
		let l = [
			v1[1] * v2[2] - v1[2] * v2[1],
			v1[2] * v2[0] - v1[0] * v2[2],
			v1[0] * v2[1] - v1[1] * v2[0]
		];
		if (Math.hypot(l[0], l[1], l[2]) < .001) l = [
			0,
			0,
			1
		];
		membro([
			pulso,
			[
				.29,
				-.66,
				.1
			],
			a
		], [
			.15,
			.185,
			.145
		], [
			.8,
			.5,
			.3
		], 22);
		const q = membro([
			[
				mix(.29, a[0], .55),
				mix(-.66, a[1], .55),
				mix(.1, a[2], .55)
			],
			a,
			b,
			c
		], [
			.165,
			.148,
			.138,
			.122
		], l, 34, 1, .9);
		eD.push({
			...q,
			d: 4
		});
	}
	const b = o.braco ?? [
		0,
		-1,
		0
	];
	const no = (d) => pr([
		b[0] * d,
		-.98 + b[1] * d,
		b[2] * d
	]);
	const mg = o.manga ?? 1.05;
	const lb = eixo([
		1,
		0,
		0
	]);
	{
		const fim = mg > 0 ? mg + .5 : .35;
		const N = 12;
		ms.push({
			p: tubo3(Array.from({ length: 13 }, (_, k) => no(-.12 + (fim + .12) * k / N)), (u) => {
				const d = -.12 + (fim + .12) * u;
				return (.232 + .075 * cl(d / 1.1) + .012 * Math.exp(-(((d + .02) / .1) ** 2))) * s;
			}, {
				nu: 26,
				ach: .78,
				lado: lb
			}),
			id: 23,
			mole,
			fecha: true
		});
	}
	if (mg > 0) {
		const N = 34;
		const zig = (i) => Math.floor(i / 2) % 2 ? 1 : 0;
		const len = 3.6;
		const boca = tubo3(Array.from({ length: 35 }, (_, k) => no(mg + len * k / N)), (u) => (.43 + .34 * u ** .8 + (u < .02 ? .02 : 0)) * s, {
			nu: 44,
			ach: .82,
			lado: lb,
			gomo: (u, a) => 1 + (.05 * Math.sin(a * 5 + u * 7) + .03 * Math.sin(a * 9 - u * 12)) * cl(u * 5)
		});
		ms.push({
			p: boca,
			cor: (i, j) => j === 0 ? .75 : j === 2 || j === 6 ? .12 : j > 2 && j < 6 ? j - 3 === zig(i) + i % 2 ? .1 : .66 : .5,
			id: 12,
			mole: .25 * s,
			fecha: true
		});
	}
	if (o.dado) ms.push(...cubo(pr(o.dado.p), o.dado.s * s, o.dado.m));
	if (o.solto) ms.push(...cubo([
		o.solto.x,
		o.solto.y,
		o.solto.z
	], o.solto.s, o.solto.m));
	for (const q of ms) if (!q.vazado) {
		const pano = q.id === 12;
		const c = q.cor;
		q.cru = true;
		q.cor = pano ? (i, j) => {
			const k = c ? c(i, j) : .5;
			return k === .5 ? .42 : k;
		} : () => .86;
	}
	let [x0, y0, x1, y1] = [
		1e9,
		1e9,
		-1e9,
		-1e9
	];
	for (const q of ms) for (const l of q.p) for (const p of l) {
		x0 = Math.min(x0, p[0]);
		x1 = Math.max(x1, p[0]);
		y0 = Math.min(y0, p[1]);
		y1 = Math.max(y1, p[1]);
	}
	const R = relevo([
		Math.max(-8, x0 - 2.6),
		Math.max(-12, y0 - 2.6),
		Math.min(128, x1 + 2.6),
		Math.min(66, y1 + 2.6)
	], 6.942, ms, { chapado: s > 6 ? .3 : .2 }, s > 6 ? .75 : .36);
	const D = o.solto ?? (o.dado ? (() => {
		const p = pr(o.dado.p);
		return {
			x: p[0],
			y: p[1],
			s: o.dado.s * s,
			m: o.dado.m
		};
	})() : null);
	const out = [...D ? dado(D.x, D.y, D.s, D.m) : [], {
		...R.it,
		gr: true
	}];
	if (mg === 0) {
		const p = [
			-1.1,
			-1.25,
			-1.4
		].map((d) => {
			const q = pr([
				0,
				d,
				0
			]);
			return [
				q[0],
				q[1],
				.19 * s
			];
		});
		const f = tubo(p)(0);
		out.push({
			f,
			k: 0
		}, {
			f,
			k: .86
		});
		const q = [
			-1,
			-1.2,
			-1.42,
			-1.6
		].map((d) => pr([
			0,
			d,
			0
		]));
		const dx = q[3][0] - q[0][0];
		const dy = q[3][1] - q[0][1];
		const dl = Math.hypot(dx, dy) || 1;
		for (const l of [-1, 1]) out.push({
			p: q.map((c, k) => [c[0] - dy / dl * l * (.235 + .012 * k) * s, c[1] + dx / dl * l * (.235 + .012 * k) * s]),
			e: s > 6 ? .8 : .4
		});
	}
	const linha = (ps, e) => {
		let g = [];
		const fim = () => {
			if (g.length > 1) out.push({
				p: g,
				c: true,
				apaga: true,
				fino: !e,
				e
			});
			g = [];
		};
		for (const p of ps) if (Math.abs(R.z(p[0], p[1]) - p[2]) < .09 * s) g.push([p[0], p[1]]);
		else fim();
		fim();
	};
	if (s > 14) {
		const L = (ps, e) => linha(liso3(ps, 5).map(pr), e);
		L([
			[
				.4,
				-.2,
				.17
			],
			[
				.16,
				-.24,
				.13
			],
			[
				-0,
				-.46,
				.12
			],
			[
				.02,
				-.84,
				.19
			]
		], .018 * s);
		L([
			[
				.43,
				-.14,
				.15
			],
			[
				.1,
				-.24,
				.13
			],
			[
				-.36,
				-.42,
				.16
			]
		]);
		L([
			[
				-.45,
				-.24,
				.12
			],
			[
				-.08,
				-.12,
				.14
			],
			[
				.2,
				0,
				.15
			]
		]);
		for (const c of [0, .05]) L([
			[
				-.17,
				-.96 - c,
				.13
			],
			[
				0,
				-.985 - c,
				.18
			],
			[
				.17,
				-.96 - c,
				.13
			]
		]);
		for (const f of eD) {
			const js = f.d < 4 ? [2, 3] : [2];
			const m = ms.find((q) => q.id === 30 + f.d);
			for (const j of js) {
				const a = 1 + (j - 1) * 6 + 2;
				for (const d of [0, 1]) {
					const an = m.p[Math.min(m.p.length - 1, a + d)];
					for (const [i0, i1] of [[1, 10], [12, 21]]) {
						const t = an.slice(i0 + 1, i1);
						linha(d ? t.slice(2, -2) : t);
					}
				}
			}
			const n = m.p.length - 1;
			const pt = (v, a) => {
				return m.p[Math.max(0, Math.min(n, Math.round(n - 1.2 - v)))][(Math.round(a) % 22 + 22) % 22];
			};
			const dorso = f.d < 4 ? 5.5 : 16.5;
			const un = [];
			for (let k = 0; k <= 10; k++) {
				const g = k / 10 * Math.PI;
				un.push(pt(1 + 3.4 * Math.sin(g), dorso - 3.4 * Math.cos(g)));
			}
			linha(un);
		}
	}
	return out;
}
// src/ui/conto/casafeita.ts
const ruaDeDia = (t) => {
	const u = t / 5.5;
	return cidadeDia(t + 11, {
		p: [
			mix(-2.7, -3.1, suave(u)),
			1.75 + .03 * Math.sin(t * 5),
			mix(8.8, 13, u)
		],
		yaw: mix(6, -7, suave(u)),
		pitch: mix(6.5, 7.5, u),
		f: 58
	}, { mais: (R) => {
		poe$1(R, -8.1, 0, 17.4, (x, y, k) => forno(x, y, k, t));
		poe$1(R, 4.1, 0, 19.2, (x, y, k) => tear(x, y, k, t));
		poe$1(R, mix(1.9, -1.9, t / 5.5), 0, 17.4 + .42 * t, (x, y, k) => aguadeiro(x, y, 1.72 * k, andando(t * 5.4, -1), {
			saia: .22,
			listras: 2,
			cabelo: "pano",
			rosto: -1
		}, t, -1));
	} }).cena;
};
const tijolo = (x, y, w, h, a = 0) => {
	const c = Math.cos(a);
	const s = Math.sin(a);
	const f = [
		[-w / 2, -h / 2],
		[w / 2, -h / 2],
		[w / 2, h / 2],
		[-w / 2, h / 2]
	].map(([p, q]) => [x + p * c - q * s, y + p * s + q * c]);
	return [
		{
			f,
			k: 0
		},
		{
			f,
			k: .8,
			t: 1
		},
		{
			p: [...f, f[0]],
			e: .5
		}
	];
};
const ultimoTijolo = (t) => {
	const c = cidadeDia(t + 6, {
		p: [
			.6,
			1.9,
			-1.5
		],
		yaw: -11,
		pitch: 5,
		f: 60
	}, {
		so: true,
		extra: [{
			x: -2.4,
			z: 12,
			h: 1.7,
			p: { ...andando(t * 6, -1) },
			r: {
				saia: .24,
				listras: 2,
				cabelo: "solto",
				rosto: -1
			}
		}]
	}).cena;
	const Y = 47;
	const PO = 1.9;
	const i = [...chaoDia(43)];
	const X0 = 58;
	const X1 = 112;
	const T = 3.2;
	const H = 43.8 / 11;
	const W = 6.75;
	i.push({
		f: [
			[X1, Y],
			[138, 55],
			[138, 59],
			[78, 59],
			[62, Y]
		],
		k: 0
	});
	for (let k = 0; k < 14; k++) i.push({
		p: [[64 + k * 4.4, 47.3], [79 + k * 4.4, 56]],
		fino: true,
		t: 5
	});
	const lado = [
		[X0, T],
		[51, 6.2],
		[51, 44],
		[X0, Y]
	];
	i.push({
		f: lado,
		k: 0
	}, {
		f: lado,
		k: .62,
		t: 0
	});
	for (let k = 1; k < 11; k++) i.push({
		p: [[X0, T + k * H], [51, 6.2 + k * 37.8 / 11]],
		apaga: true,
		fino: true
	});
	i.push({
		p: [...lado, lado[0]],
		e: .7
	});
	const fr = [
		[X0, T],
		[X1, T],
		[X1, Y],
		[X0, Y]
	];
	i.push({
		f: fr,
		k: 0
	}, {
		f: fr,
		k: .27,
		t: 5
	});
	const vx = 78.25;
	const vy = 13.154545454545453;
	const q = rnd(91);
	for (let r = 0; r < 11; r++) {
		i.push({
			p: [[X0, T + r * H], [X1, T + r * H]],
			fino: true,
			t: 5
		});
		for (let k = 0; k <= 8; k++) {
			const x = X0 + (k + (r % 2 ? 0 : .5)) * W;
			if (x > 58.5 && x < 111.5) i.push({
				p: [[x, T + r * H], [x, T + (r + 1) * H]],
				fino: true,
				t: 5
			});
			if (q() < .3) {
				const a = [
					[x + .4, T + r * H + .4],
					[Math.min(111.7, x + W - .4), T + r * H + .4],
					[Math.min(111.7, x + W - .4), T + (r + 1) * H - .4],
					[x + .4, T + (r + 1) * H - .4]
				];
				if (x > X0) i.push({
					f: a,
					k: .3,
					t: 0,
					v: true
				});
			}
		}
	}
	const po = [
		[71.05, Y],
		[71.05, 19.923636363636362],
		[85.05, 19.923636363636362],
		[85.05, Y]
	];
	i.push({
		f: po,
		k: 0
	}, {
		p: po,
		e: .7
	}, {
		f: [
			[68.55, 16.34],
			[87.55, 16.34],
			[87.55, 19.923636363636362],
			[68.55, 19.923636363636362]
		],
		k: 0
	}, {
		f: [
			[68.55, 16.34],
			[87.55, 16.34],
			[87.55, 19.923636363636362],
			[68.55, 19.923636363636362]
		],
		k: .75,
		t: 0
	}, {
		p: [
			[68.55, 16.34],
			[87.55, 16.34],
			[87.55, 19.923636363636362],
			[68.55, 19.923636363636362],
			[68.55, 16.34]
		],
		e: .5
	});
	i.push({
		p: Array.from({ length: 33 }, (_, n) => [X0 + n * 54 / 32, T + (n % 2 ? .7 : 2.6)]),
		t: 1
	});
	i.push({
		p: [...fr, fr[0]],
		e: .8
	}, {
		p: [[57, T], [113, T]],
		e: 1.2
	});
	const vao = [
		[vx - W / 2, vy - H / 2],
		[81.625, vy - H / 2],
		[81.625, 15.145454545454543],
		[vx - W / 2, 15.145454545454543]
	];
	const u = suave((t - .25) / 1.65);
	const foi = de(t, 2.05, 2.4);
	const festa0 = de(t, 2.45, 2.8499999999999996);
	if (t < 1.95) i.push({
		f: vao,
		k: 0
	}, {
		p: [...vao, vao[0]],
		e: .6
	});
	const es = [];
	for (const l of [0, 5.2]) es.push({
		p: [[101.5 + l, 50], [104.5 + l, -3.8]],
		e: 1.5,
		apaga: true
	}, {
		p: [[101.5 + l, 50], [104.5 + l, -3.8]],
		e: .8
	});
	for (let k = 1; k < 13; k++) es.push({
		p: [[101.5 + k * .23, 50 - k * 4.1], [106.7 + k * .23, 50 - k * 4.1]],
		e: .6
	});
	const am2 = Math.sin(t * 4.2);
	es.push(...figura(105.6, 32.4, 27, {
		le: [-10, -22],
		ld: [18, -30],
		be: [-150, -170],
		bd: [140, 170],
		cab: -4
	}, {
		...POVO$1[3],
		rosto: festa0 > .4 ? -1 : 2,
		ri: festa0,
		vento: sopro$2(t, 90),
		pegaE: [
			mix(103.4, 96, festa0),
			mix(4.7, .20000000000000018, festa0),
			-1
		],
		pegaD: [
			108.2 + am2 * .7,
			4.2 - am2,
			1
		]
	}));
	const F = 64.5;
	const pula = foi * .7 * Math.abs(Math.sin((t - PO) * 6));
	const qy = 22.2 - pula;
	const bx = mix(71, 77.95, u);
	const by = mix(19.154545454545453, vy, suave((t - .2) / 1.2)) - .9 * Math.sin(u * Math.PI);
	const festa = festa0;
	const bate = t > PO && t < 2.45 ? .8 * Math.abs(Math.sin((t - PO) * 15)) : 0;
	const kH = 23;
	const mE = [];
	const tj = t < 1.95 ? tijolo(bx, by, 6.05, 3.3818181818181814, -.12 * (1 - u)) : tijolo(vx, vy, 6.35, 3.5818181818181816);
	const menino = noQuadril(63.9, qy + .4, kH, {
		le: [50, 0],
		ld: [56, 4],
		be: [mix(60, -158, festa), mix(100, -172, festa)],
		bd: [mix(60, 150, festa), mix(100, 172 + 12 * Math.sin(t * 11), festa)],
		inc: 13 - 10 * festa,
		cab: 2 - 12 * festa
	}, {
		...MENINO,
		rosto: 1,
		ri: festa,
		vento: sopro$2(t, 60),
		...festa > .02 ? {} : {
			pegaE: [
				bx - W * .42,
				by + H * .42 - bate,
				1
			],
			pegaD: [
				bx - W * .3 + bate,
				by + (foi > 0 ? 0 : H * .5),
				1
			]
		}
	}, mE);
	const pai = figura(F, Y - pula * .4, 31, {
		...EM_PE,
		le: [-9, -3],
		ld: [9, 3],
		be: [50, 150],
		bd: [50, 150],
		cab: -8
	}, {
		...PAI,
		rosto: 1,
		ri: festa * .8,
		vento: sopro$2(t, F),
		pegaE: [
			67.9,
			qy + 6.2,
			1
		],
		pegaD: [
			69.7,
			qy + 5.2,
			1
		]
	});
	const qb = .4 * Math.sin(t * 2.3);
	const perna = uniao([
		tubo([
			[
				64.7,
				qy + .4,
				1.25
			],
			[
				67.7,
				qy + .9,
				1.05
			],
			[
				69.2,
				qy + 1.7,
				.85
			]
		]),
		tubo([
			[
				69.2,
				qy + 1.7,
				.85
			],
			[
				69.1 + qb,
				qy + 4.4,
				.8
			],
			[
				68.9 + qb,
				qy + 6.9,
				.52
			]
		]),
		tubo([[
			68.8 + qb,
			qy + 7.4,
			.5
		], [
			70.4 + qb,
			qy + 7.9,
			.36
		]])
	], {
		k: .86,
		e: .36
	});
	const am = Math.sin(t * 5);
	const barro = figura(24, 48.5, 30, {
		le: [-34, 8],
		ld: [26, 14],
		be: [38 + 10 * am, 60],
		bd: [44 + 10 * am, 66],
		inc: 26 + 6 * am - 22 * festa,
		cab: -10
	}, {
		...POVO$1[1],
		rosto: 1,
		vento: sopro$2(t, 20)
	});
	const cocho = [
		{
			f: [
				[25, 43.4],
				[43, 43.4],
				[40.5, 48.6],
				[27.5, 48.6]
			],
			k: 0
		},
		{
			f: [
				[25, 43.4],
				[43, 43.4],
				[40.5, 48.6],
				[27.5, 48.6]
			],
			k: .4,
			t: 0
		},
		{
			p: [
				[25, 43.4],
				[43, 43.4],
				[40.5, 48.6],
				[27.5, 48.6],
				[25, 43.4]
			],
			e: .6
		},
		{
			f: roda(34, 43.2, 7.4, 14, 1.5),
			k: .8,
			t: 5
		},
		{
			p: [[30.5 + am * 2, 30], [34 + am * 2.6, 43.4]],
			e: .7
		}
	];
	const velha = figura(95, 48.5, 29, {
		...EM_PE,
		be: [mix(28, -150, festa), mix(96, -172, festa)],
		bd: [mix(-20, 150, festa), mix(-100, 172, festa)],
		inc: -4,
		cab: -6
	}, {
		...VELHA,
		rosto: -1,
		ri: festa,
		vento: sopro$2(t, 95)
	});
	const pi = [];
	for (const [a, b] of [
		[86.6, 45.4],
		[84.6, 48.6],
		[89.6, 48.7]
	]) pi.push(...tijolo(a, b, 5.2, 3.1));
	const po2 = [];
	if (t > PO && t < 2.5999999999999996) for (let k = 0; k < 14; k++) {
		const a = k / 14 * 6.28;
		const d = (t - PO) * 16;
		po2.push({
			dot: [
				vx + Math.cos(a) * (3 + d * .5),
				vy + Math.sin(a) * (2 + d * .3) + d * d * .05,
				.4 * (1 - (t - PO) / .7) + .1
			],
			t: 2
		});
	}
	c.g.push({
		i,
		ferve: 0,
		treme: .05
	}, {
		i: [
			...es,
			...pi,
			...sombraNoChao(24, 48.5, 30),
			...sombraNoChao(F, Y, 34),
			...barro,
			...cocho,
			...velha
		],
		ferve: 2
	}, {
		i: t < PO ? [
			...menino,
			...tj,
			...pai,
			...perna
		] : [
			...tj,
			...menino,
			...pai,
			...perna
		],
		ferve: 2
	}, { i: po2 });
	return c;
};
const BATE = .38;
const QUEBRA$1 = .72;
const jarroCai = (t) => {
	const c = cidadeDia(t + 3, {
		p: [
			6.5,
			1.9,
			1.2
		],
		yaw: 0,
		pitch: 3,
		f: 62
	}, {
		extra: [{
			x: 4.1,
			z: 6.3,
			h: 1.12,
			p: {
				...EM_PE,
				be: [40, 80],
				bd: [30, 70],
				cab: 4
			},
			r: {
				...MENINO,
				rosto: 1
			}
		}],
		ceu: void 0
	}).cena;
	const Y = 55.5;
	const an = Math.max(0, t - BATE);
	const re = salta(t, BATE, .93);
	const ax = mix(mix(33, 49, t / BATE > 1 ? 1 : t / BATE), 31, re);
	const bx = mix(mix(86, 69, t / BATE > 1 ? 1 : t / BATE), 89, re);
	const susto = salta(t, BATE, .5800000000000001) * (1 - de(t, 1.05, 1.35));
	const aA = salta(t, 1.35, 1.6);
	const aB = salta(t, 1.75, 2);
	const trA = 3 * Math.sin(t * 10) * aA;
	const trB = 3 * Math.sin(t * 11 + 1) * aB;
	const olha = de(t, .8, 1) * (1 - de(t, 1.3, 1.5));
	const anda = (d) => andando(2 + t * 7, d);
	const abre = (d) => ({
		le: [-20, -6],
		ld: [22, 6],
		be: [-70, -110],
		bd: [70, 110],
		inc: -d * 13,
		cab: d * 8
	});
	const ap = (d, k, s) => ({
		le: d > 0 ? [-20, -8] : [-24, -2],
		ld: d > 0 ? [24, 2] : [20, 8],
		be: d > 0 ? [-24, -40 - 10 * s] : [mix(-20, -64 + s, k), mix(-10, -101 + s, k)],
		bd: d > 0 ? [mix(20, 64 - s, k), mix(10, 101 - s, k)] : [24, 40 + 10 * s],
		inc: d * (4 + 7 * k + .6 * s),
		cab: d * -4
	});
	const pA = mistura(t < BATE ? anda(1) : mistura(abre(1), ap(1, 0, 0), 1 - susto), ap(1, 1, trA), cl(aA));
	const pB = mistura(t < BATE ? {
		...anda(-1),
		inc: 5
	} : mistura(abre(-1), ap(-1, 0, 0), 1 - susto), ap(-1, 1, trB), cl(aB));
	pA.cab = (pA.cab ?? 0) + 20 * olha;
	pB.cab = (pB.cab ?? 0) - 20 * olha;
	const i = [
		...chaoDia(49),
		...sombraNoChao(ax, Y, 40),
		...sombraNoChao(bx, Y, 38)
	];
	const JX = 60;
	if (t >= BATE && t < QUEBRA$1) {
		const u = an / .33999999999999997;
		i.push(...jarro(mix(60.5, JX, u), mix(41, 55.1, u) - 13 * u * (1 - u) * 4 * .5, 15, -150 * u));
	}
	if (t >= QUEBRA$1) {
		const q = rnd(77);
		const u = 1 - Math.exp(-(t - QUEBRA$1) * 5);
		i.push({
			f: roda(61, 55.9, 13 * u, 18, 1.8 * u),
			k: 0
		}, {
			f: roda(61, 55.9, 13 * u, 18, 1.8 * u),
			k: .12,
			t: 4
		}, {
			p: roda(61, 55.9, 13 * u, 18, 1.8 * u),
			fino: true,
			t: 1
		});
		const v = t - QUEBRA$1;
		for (let k = 0; k < 22; k++) {
			const a = -Math.PI * q();
			const s = 14 + 22 * q();
			const y = Y + Math.sin(a) * s * v + 60 * v * v;
			if (y < 56) i.push({
				dot: [
					JX + Math.cos(a) * s * v,
					y,
					.3 + .2 * q()
				],
				t: 2
			});
		}
		for (let k = 0; k < 11; k++) {
			const d = (k - 5) * 2.5 + (q() - .5) * 2;
			const h = 5 + 9 * q();
			const w = cl(v / (.32 + .02 * k));
			i.push(...cacoBarro(JX + d * w, 55.3 - 4 * h * w * (1 - w) + k % 3 * .55, k === 4 ? 3 : 1.3 + 1.1 * q(), q() * 6 + 5 * w * (1 - w) * 2, k + 7));
		}
	}
	const A = figura(ax, Y, 40, pA, {
		...UM_A,
		rosto: 1,
		dedoD: aA > .3,
		vento: sopro$2(t, ax)
	});
	const B = figura(bx, Y, 39, pB, {
		...UM_B,
		rosto: -1,
		dedoE: aB > .3,
		vento: sopro$2(t, bx),
		...t < BATE ? {
			pegaE: [
				bx - 11.6,
				31.5,
				-1
			],
			pegaD: [
				bx - 5.6,
				38.5,
				-1
			]
		} : {}
	});
	const J = t < BATE ? jarro(bx - 8.2, 41.5 + .5 * Math.sin(t * 14), 15, -5) : [];
	const ch = t >= .34 && t < .5800000000000001 ? Array.from({ length: 9 }, (_, k) => {
		const a = k / 9 * 6.283 + .3;
		const r0 = 5 + 16 * (t - BATE + .04);
		return {
			p: [[59 + Math.cos(a) * r0, 27 + Math.sin(a) * r0], [59 + Math.cos(a) * (r0 + 4.5), 27 + Math.sin(a) * (r0 + 4.5)]],
			e: .6,
			t: 2
		};
	}) : [];
	c.g.push({
		i: [
			...i,
			...B,
			...J,
			...A,
			...ch
		],
		ferve: 2
	});
	return c;
};
const QUINA = 1.2;
const PARA = 2.36;
const V4 = junta$1(gx(33), gy(-27));
const S4 = 7.6;
const naQuina = (t) => {
	const at = (x, y, z) => {
		const q = vez(V4, [
			x,
			y - 1,
			z
		]);
		const f = 1 / (1 - q[2] * .012);
		return [60 + q[0] * S4 * f, 30.5 - q[1] * S4 * f];
	};
	const c = cidadeDia(t + 9, {
		p: [
			6.2,
			2.7,
			5.6
		],
		yaw: -8,
		pitch: -4,
		f: 62
	}, {
		so: true,
		semMesa: true
	}).cena;
	const deitado = gz(-90);
	let W;
	let x;
	let y = 1;
	let psi = 0;
	if (t < .78) {
		const u = 1 - (1 - t / .78) ** 1.5;
		const th = -270 * (1 - u);
		W = junta$1(gz(th), junta$1(gy(-90), deitado));
		x = 4.4 + 6 * (1 - u);
		const r = (th % 90 + 90) % 90;
		y = Math.SQRT1_2 * 2 * Math.cos((r - 45) * (Math.PI / 180));
	} else if (t < 1.02) {
		const u = suave((t - .78) / .24);
		W = junta$1(gy(-90 * (1 - u)), deitado);
		x = mix(4.4, 2, u);
	} else {
		if (t < QUINA) psi = 49 * Math.sin((t - 1.02) / .17999999999999994 * Math.PI / 2);
		else if (t < 2.12) {
			const s = t - QUINA;
			psi = 45 + 4.6 * Math.cos(s * 8.6) * Math.exp(-s * 1.25) + .7 * Math.sin(s * 23);
		} else if (t < PARA) psi = 45 + 45 * ((t - 2.12) / .23999999999999977) ** 2.1;
		else psi = 90 - 5 * Math.exp(-(t - PARA) * 9) * Math.abs(Math.sin((t - PARA) * 22));
		W = junta$1(gz(psi), deitado);
		const a = (45 - psi) * Math.PI / 180;
		x = 1 + Math.SQRT2 * Math.sin(a);
		y = Math.SQRT2 * Math.cos(a);
	}
	const [dx, dy] = at(x, y, 0);
	const bateu = t - PARA;
	const mesa = [];
	const X0 = -7.2;
	const Z0 = -3.3;
	const top = [
		at(X0, 0, Z0),
		at(17, 0, Z0),
		at(17, 0, 9),
		at(X0, 0, 9)
	];
	const esp = [
		at(X0, 0, Z0),
		at(X0, 0, 9),
		at(X0, -1.5, 9),
		at(X0, -1.5, Z0)
	];
	mesa.push({
		f: esp,
		k: 0
	}, {
		f: top,
		k: 0
	}, {
		f: top,
		k: .36,
		t: 5
	}, {
		p: [
			top[1],
			top[0],
			top[3]
		],
		e: .95
	});
	mesa.push({
		p: Array.from({ length: 57 }, (_, n) => at(-6.65 + n * .42, 0, Z0 + (n % 2 ? .78 : .32))),
		t: 1
	}, {
		p: [at(-6.2, 0, -2.28), at(17, 0, -2.28)],
		fino: true,
		t: 1
	});
	mesa.push({
		p: Array.from({ length: 29 }, (_, n) => at(X0 + (n % 2 ? .78 : .32), 0, -2.75 + n * .42)),
		t: 1
	}, {
		p: [at(-6.18, 0, -2.3), at(-6.18, 0, 9)],
		fino: true,
		t: 1
	});
	const q = rnd(404);
	for (let n = 0; n < 44; n++) {
		const a = -5.800000000000001 + q() * 17;
		const b = -1.9 + q() * 7;
		const l = (q() - .5) * .9;
		mesa.push({
			p: [at(a, 0, b), at(a + .5 * q(), 0, b + l)],
			fino: true,
			t: n % 3 ? 4 : 0
		});
	}
	const circ = (r) => Array.from({ length: 37 }, (_, n) => at(.4 + Math.cos(n / 36 * 6.2832) * r, 0, .5 + Math.sin(n / 36 * 6.2832) * r));
	mesa.push({
		p: circ(3.05),
		e: .5,
		t: 0
	}, {
		p: circ(2.8),
		fino: true,
		t: 0
	});
	const lg = 1.02 + .4 * Math.abs(Math.sin(psi * Math.PI / 90));
	const alt = Math.max(0, y - 1);
	const so = [
		[x - lg, 1.05],
		[x + lg, 1.05],
		[x + lg + 2.2 + alt, .35],
		[x + lg + 2.2 + alt, -1.5],
		[x + lg, -1.1],
		[x - lg, -1.1]
	].map(([a, b]) => at(a, 0, b));
	mesa.push({
		f: so,
		k: 0
	});
	for (let n = 0; n < 6; n++) mesa.push({
		p: [at(x + .6, 0, .95 - n * .4), at(x + lg + 2.1 + alt, 0, .3 - n * .36)],
		fino: true,
		t: 5
	});
	const cai = de(t, PARA, 2.78);
	const tr = (1 - cai) * (t < QUINA ? 1 : .35);
	const braço = (d, f) => [d * mix(68 + 2.5 * tr * Math.sin(t * 10 + f), 9, cai), d * mix(101 + 2.5 * tr * Math.sin(t * 10 + f), 14, cai)];
	const ol = cl((dx - 60) / 50, -1, 1) * 8;
	const A = figura(6, 72.5, 84, {
		...EM_PE,
		bd: braço(1, 0),
		be: [-12, -6],
		inc: 6 * (1 - cai),
		cab: 12 * cai + ol * .3
	}, {
		...UM_A,
		rosto: 1,
		dedoD: cai < .35,
		vento: sopro$2(t, 6) * .5
	});
	const B = figura(112, 77, 82, {
		...EM_PE,
		be: braço(-1, 2),
		bd: [12, 6],
		inc: -6 * (1 - cai),
		cab: -12 * cai + ol * .3
	}, {
		...UM_B,
		rosto: -1,
		dedoE: cai < .35,
		vento: sopro$2(t, 112) * .5
	});
	const sobe = de(t, 2.46, 3.0599999999999996);
	const K = 74;
	const menino = figura(87, 24.4 - 1.2 * sobe + .35 * Math.sin(t * 2) + K * .868, K, {
		...EM_PE,
		cab: ol * .7,
		inc: 0
	}, {
		...MENINO,
		rosto: 0,
		vento: sopro$2(t, 87)
	});
	const [m0, m1] = [at(1.5, 0, -3.1999999999999997), at(5.6, 0, -3.1999999999999997)];
	const dedos = [m0, m1].flatMap(([a, b]) => uniao([
		0,
		1,
		2,
		3
	].map((n) => tubo([[
		a + n * 1.3,
		b - .9 + n * .33,
		.62
	], [
		a - .25 + n * 1.3,
		b + 1.15 + n * .33,
		.55
	]])), {
		k: .86,
		e: .4
	}).concat([
		.5,
		1.5,
		2.5
	].map((n) => ({
		p: [[a + n * 1.3, b - .7 + n * .33], [a - .2 + n * 1.3, b + 1.3 + n * .33]],
		apaga: true,
		fino: true
	}))));
	const po = [];
	for (const [t0, f] of [[PARA, 1], [1.02, .35]]) {
		const s = t - t0;
		if (s < 0 || s > .55) continue;
		for (let n = 0; n < 12; n++) {
			const a = n / 12 * 6.2832;
			const r = 1.35 + (1 - Math.exp(-s * 7)) * 1.25 * f;
			const p = at(x + Math.cos(a) * r, .12 + .25 * s, Math.sin(a) * r);
			po.push({
				f: roda(p[0], p[1], (.7 + 1.6 * s) * f + .2, 8, (.5 + s) * f + .15),
				k: .55 * (1 - s / .55),
				t: 1,
				v: true
			});
		}
	}
	const bri = de(t, 2.4099999999999997, 2.56) * (1 - de(t, 2.91, 3.3099999999999996));
	if (bri > 0) for (let n = 0; n < 9; n++) {
		const a = -Math.PI * (.08 + n / 8 * .84);
		po.push({
			p: [[60 + Math.cos(a) * 14, 28 + Math.sin(a) * 13.5], [60 + Math.cos(a) * (14 + 4.5 * bri), 28 + Math.sin(a) * (13.5 + 4.5 * bri)]],
			e: .55 * bri,
			t: 2
		});
	}
	const corre = [];
	if (t < .8) for (let n = 0; n < 5; n++) {
		const p = at(x + 1.6 + n * .3, .5 + n * .35, .6 - n * .3);
		const w = at(x + 3.4 + n * .5, .5 + n * .35, .6 - n * .3);
		corre.push({
			p: [p, w],
			fino: n % 2 === 0,
			t: 1
		});
	}
	const tre = bateu > 0 && bateu < .3 ? .5 * Math.exp(-bateu * 12) * Math.sin(bateu * 70) : 0;
	c.g.push({
		i: [...longe$1(A, 5), ...longe$1(B, 5)],
		ferve: 3
	}, {
		i: menino,
		ferve: 3
	}, {
		i: mesa,
		ferve: 0,
		treme: .05
	}, {
		i: dedos,
		ferve: 3
	}, { i: po }, { i: corre }, {
		i: dado(dx, dy, S4, junta$1(V4, W)),
		ferve: 3,
		treme: .1
	});
	if (tre) for (const g of c.g) g.dy = tre;
	return c;
};
const ENCAIXA = 1.7;
const consertam = (t) => {
	const c = cidadeDia(t + 14, {
		p: [
			6.5,
			1.75,
			1.6
		],
		yaw: 0,
		pitch: 4,
		f: 62
	}).cena;
	const Y = 47.4;
	const H = 46;
	const jy = 48;
	const u = suave((t - .15) / 1.55);
	const ri = de(t, 2.15, 2.6);
	const junto = suave((t - 2.3) / .75);
	const bob = ri * Math.abs(Math.sin(t * 8.2)) * .9;
	const ax = mix(37, 47, junto);
	const bx = mix(84, 71.5, junto);
	const joelho = (d, i) => ({
		le: [d * 16, d * -84],
		ld: [d * 4, d * -88],
		be: [d * 40, d * 80],
		bd: [d * 40, d * 80],
		inc: d * i
	});
	const alvo = noJarro(60, jy, 17.5, 0)([.22, -.48]);
	const cx = mix(alvo[0] + 13, alvo[0], u);
	const cy = mix(alvo[1] - 6, alvo[1], u) - 3 * Math.sin(u * Math.PI) + (t < ENCAIXA && t > 1.35 ? .3 * Math.sin(t * 30) : 0);
	const aperta = t > ENCAIXA && t < 2.2 ? .7 * Math.sin((t - ENCAIXA) * 14) ** 2 : 0;
	const omb = [bx - 1.5, 20.4 + bob];
	const A = figura(ax, Y - bob * .4, H, {
		...joelho(1, 15 - 9 * ri),
		cab: 12 - 26 * ri + 5 * ri * Math.sin(t * 8.2)
	}, {
		...UM_A,
		rosto: 1,
		ri,
		vento: sopro$2(t, ax),
		pegaE: [
			53.2 + junto,
			42.5 - aperta * .3,
			1
		],
		pegaD: junto > 0 ? [
			mix(55, omb[0], junto),
			mix(36, omb[1], junto) - 5 * Math.sin(junto * Math.PI),
			mix(1, -1, junto) > 0 ? 1 : -1
		] : [
			55.4,
			36.5,
			1
		]
	});
	const B = figura(bx, Y - ri * Math.abs(Math.sin(t * 8.2 + 1)) * .35, H * .97, {
		...joelho(-1, 15 - 10 * ri),
		cab: -12 + 27 * ri - 5 * ri * Math.sin(t * 7.6)
	}, {
		...UM_B,
		rosto: -1,
		ri,
		vento: sopro$2(t, bx),
		pegaD: [
			68.6,
			43,
			-1
		],
		pegaE: [
			cx + 1.8 - aperta,
			cy - .6,
			-1
		]
	});
	const mo = de(t, 2.85, 3.05);
	const mao = mo > 0 ? uniao([
		0,
		1,
		2,
		3
	].map((n) => tubo([[
		bx + 4 + n * .22,
		22.2 + bob + n * .78,
		.5
	], [
		bx + 4 - 2.1 * mo + n * .1,
		22.7 + bob + n * .86,
		.42
	]])), {
		k: .86,
		e: .42
	}) : [];
	const J = jarro(60, jy, 17.5, 0, {
		racha: true,
		falta: t < ENCAIXA
	});
	const k17 = 17.5;
	const cc = FALTA_JARRO.map(([a, b]) => {
		const g = .5 * (1 - u);
		const p = (a - .22) * k17;
		const q = (b + .48) * k17;
		return [cx + p * Math.cos(g) - q * Math.sin(g), cy + p * Math.sin(g) + q * Math.cos(g)];
	});
	const caquinho = t < ENCAIXA ? [
		{
			f: cc,
			k: 0
		},
		{
			f: cc,
			k: .75,
			t: 1
		},
		{
			p: [...cc, cc[0]],
			e: .5
		}
	] : [];
	const br = [];
	const bk = de(t, ENCAIXA, 1.8199999999999998) * (1 - de(t, 2.1, 2.4));
	if (bk > 0) for (let n = 0; n < 8; n++) {
		const a = n / 8 * 6.2832 + .3;
		br.push({
			p: [[alvo[0] + Math.cos(a) * 5.4, alvo[1] + Math.sin(a) * 5], [alvo[0] + Math.cos(a) * (5.4 + 3 * bk), alvo[1] + Math.sin(a) * (5 + 3 * bk)]],
			e: .5 * bk,
			t: 2
		});
	}
	const kid = figura(105, 48, 29, {
		...EM_PE,
		be: [-20, -8],
		bd: [mix(20, 40, ri), mix(40, 130, ri)],
		inc: -5 + 2 * ri,
		cab: -4 + 4 * ri * Math.sin(t * 7)
	}, {
		...MENINO,
		rosto: -1,
		ri: ri * .9,
		vento: sopro$2(t, 105)
	});
	const i = [
		...chaoDia(41),
		...sombraNoChao(ax, 47.8, 30),
		...sombraNoChao(bx, 47.8, 30),
		...sombraNoChao(61, jy, 15, 4),
		...sombraNoChao(105, 48, 27)
	];
	for (const [x, n] of [
		[49, 1],
		[71.5, 2],
		[66.5, 3]
	]) i.push(...cacoBarro(x, 49.6 + n % 2, .7, n, n + 20));
	c.g.push({
		i,
		ferve: 2
	}, {
		i: junto > .02 ? [
			...A,
			...B,
			...mao,
			...kid
		] : [...A, ...kid],
		ferve: 2
	}, {
		i: J,
		ferve: 4
	}, {
		i: junto > .02 ? [] : [...caquinho, ...B],
		ferve: 2
	}, { i: br });
	return c;
};
const pote = (x, y, h, seed, luz, sem = false) => {
	const q = rnd(seed * 53 + 7);
	const l = x < 60 ? 1 : -1;
	const at = ([a, b]) => [x + a * l * h * .86, y + b * h];
	const t = luz > .6 ? 0 : 5;
	const tc = luz > .6 ? void 0 : luz > .3 ? 1 : 5;
	const e = .35 + .012 * h;
	const lado1 = [
		[.2, 0],
		[.38, -.1],
		[.49, -.29],
		[.48, -.46],
		[.38, -.61],
		[.25, -.7]
	];
	const cima = sem ? [
		[.27, -.73],
		[.2, -.69],
		[.14, -.78],
		[.05, -.7],
		[-.03, -.76],
		[-.11, -.68],
		[-.2, -.77],
		[-.27, -.7]
	] : [
		[.15, -.77],
		[.135, -.86],
		[.2, -.93],
		[.2, -.97],
		[-.2, -.97],
		[-.2, -.93],
		[-.135, -.86],
		[-.15, -.77]
	];
	const c = [
		...lado1,
		...cima,
		...[...lado1].reverse().map(([a, b]) => [-a, b])
	].map(at);
	const o = [];
	if (!sem) for (const m of [-1, 1]) {
		const asa = [
			[.14, -.86],
			[.27, -.92],
			[.37, -.85],
			[.38, -.7],
			[.32, -.63]
		].map(([a, b]) => [...at([a * m, b]), .026 * h]);
		o.push({
			f: tubo(asa)(.6),
			k: 0
		}, {
			f: tubo(asa)(.2),
			k: .95,
			t: tc ?? 0
		}, {
			f: tubo(asa)(-.4),
			k: 0
		}, {
			f: tubo(asa)(-.4),
			k: .2 + .3 * luz,
			t
		});
	}
	if (sem) {
		const tr = Array.from({ length: 13 }, (_, k) => at([Math.cos(k / 12 * Math.PI) * .27, -.7 - Math.sin(k / 12 * Math.PI) * .09 - k % 2 * .02]));
		o.push({
			f: tr,
			k: 0
		}, {
			p: tr,
			e: e * .7,
			t: 5
		});
	}
	o.push({
		f: c,
		k: 0
	}, {
		f: c,
		k: .14 + .22 * luz,
		t
	});
	o.push({
		f: [
			[.14, -.84],
			[.25, -.7],
			[.38, -.61],
			[.48, -.46],
			[.49, -.29],
			[.38, -.1],
			[.2, 0],
			[.32, -.2],
			[.35, -.42],
			[.2, -.64]
		].map(at),
		k: .65 * luz,
		t: 1,
		v: true
	});
	for (const m of [
		-.43,
		-.35,
		-.26
	]) o.push({
		p: [
			-.6,
			-.46,
			-.3,
			-.14
		].map((b) => at([m * (1 - 1.6 * (b + .4) ** 2), b])),
		c: true,
		fino: true,
		t: 4
	});
	const banda = (v, w, d) => Array.from({ length: 21 }, (_, k) => {
		const a = -1 + k / 10;
		return at([a * w, v + (k % 2 ? d : -d) + .05 * Math.sqrt(1 - a * a)]);
	});
	o.push({
		p: banda(-.6, .4, .024),
		e: .015 * h,
		t: tc
	}, {
		p: banda(-.67, .31, 0),
		c: true,
		fino: true,
		t: tc
	}, {
		p: banda(-.53, .45, 0),
		c: true,
		fino: true,
		t: tc
	});
	const fa = [
		[-.02, -.43],
		[.1, -.4],
		[.19, -.42],
		[.33, -.37],
		[.27, -.27],
		[.24, -.16],
		[.17, -.06],
		[.1, -.17],
		[.07, -.27],
		[0, -.35]
	];
	const me = [.13, -.29];
	o.push({
		f: fa.map(at),
		k: 0
	}, {
		f: fa.map(at),
		k: .7,
		t: tc ?? 1
	}, {
		f: fa.map(([a, b]) => at([mix(me[0], a, .8) + .012, mix(me[1], b, .82) + .006])),
		k: 0
	}, {
		p: [...fa, fa[0]].map(at),
		e: .011 * h,
		t: tc
	});
	for (const r of [
		[
			[-.02, -.43],
			[-.1, -.41],
			[-.16, -.46],
			[-.27, -.43]
		],
		[[-.1, -.41], [-.13, -.33]],
		[
			[.33, -.37],
			[.38, -.42],
			[.44, -.41]
		],
		[
			[.07, -.27],
			[0, -.23],
			[-.05, -.15],
			[-.14, -.12]
		],
		[
			[.1, -.4],
			[.08, -.48],
			[.12, -.52]
		]
	]) o.push({
		p: r.map(at),
		apaga: true,
		e: .014 * h
	});
	if (!sem) {
		const bo = (w, d) => Array.from({ length: 21 }, (_, k) => at([Math.cos(k / 20 * 6.2832) * w, -.965 + Math.sin(k / 20 * 6.2832) * d]));
		o.push({
			p: [...c, c[0]],
			e,
			t: tc
		}, {
			f: bo(.2, .042),
			k: 0
		}, {
			f: bo(.2, .042),
			k: .8,
			t: tc ?? 1
		}, {
			p: bo(.2, .042),
			e: .01 * h,
			t: tc
		}, {
			f: bo(.15, .027),
			k: 0
		});
	} else o.push({
		p: [...c, c[0]],
		e,
		t: tc
	});
	const [gx0, gy0] = at([.17, -.09]);
	const gl = chapa([
		[gx0 - .4 * h, y + .05 * h],
		[gx0 - .18 * h, y - .04 * h],
		[gx0 - .03 * h, gy0],
		[gx0 + .04 * h, gy0],
		[gx0 + .19 * h, y - .03 * h],
		[gx0 + .42 * h, y + .05 * h]
	], 2)(0);
	o.push({
		f: gl,
		k: 0
	}, {
		f: gl,
		k: .42 + .45 * luz,
		t: luz > .6 ? 1 : 5
	});
	for (let k = 0; k < 12; k++) o.push({
		dot: [
			gx0 + (q() - .5) * .6 * h,
			y - q() * .05 * h,
			.2 + .1 * q()
		],
		t: 3
	});
	return o;
};
const pegada = (x, y, s, l, g) => {
	const ac = .62;
	const at = (a, b) => [x + (a * Math.cos(g) - b * Math.sin(g)) * s, y + (a * Math.sin(g) + b * Math.cos(g)) * s * ac];
	const o = [{
		f: chapa([
			[-.13, .5],
			[.13, .5],
			[.15, .22],
			[.1 + .02 * l, 0],
			[.22 - .02 * l, -.26],
			[.1, -.42],
			[-.12, -.42],
			[-.22 - .02 * l, -.26],
			[-.1 + .02 * l, 0],
			[-.15, .22]
		].map(([a, b]) => at(a, b)), 2)(0),
		k: 0
	}];
	for (let k = 0; k < 5; k++) {
		const p = at((-.2 + k * .105) * l, -.56 + .028 * k * k * .7);
		o.push({
			f: roda(p[0], p[1], (k ? .048 : .08) * s, 8, (k ? .045 : .07) * s),
			k: 0
		});
	}
	return o;
};
const celeiro = (t) => {
	const ab = suave((t - .25) / .8);
	const luz = ab;
	const PX = 13.5 * ab + .35;
	const TY = 1.5;
	const BY = 32;
	const g = [];
	const M = 60;
	const por = [
		[M - PX, BY],
		[M - PX, 4.5],
		[M - PX * .6, 2.1],
		[M, TY],
		[M + PX * .6, 2.1],
		[M + PX, 4.5],
		[M + PX, BY]
	];
	const foraC = [{
		f: por,
		k: 0
	}, {
		f: por,
		k: .42,
		t: 1
	}];
	if (ab > .15) {
		for (const [x, w, y] of [
			[
				45,
				10,
				13
			],
			[
				54,
				6,
				17
			],
			[
				66,
				7,
				16
			],
			[
				72,
				9,
				11
			]
		]) {
			const f = [
				[x, 27],
				[x, y],
				[x + w, y],
				[x + w, 27]
			];
			foraC.push({
				f,
				k: 0
			}, {
				f,
				k: .3,
				t: 5
			}, {
				p: f,
				t: 1
			}, {
				p: Array.from({ length: 9 }, (_, n) => [x + n * w / 8, y + 1.1 + (n % 2 ? .9 : 0)]),
				fino: true
			});
		}
		foraC.push({
			f: [
				[40, 27],
				[80, 27],
				[80, BY],
				[40, BY]
			],
			k: 0
		}, {
			f: [
				[40, 27],
				[80, 27],
				[80, BY],
				[40, BY]
			],
			k: .7,
			t: 1
		});
	}
	const chega = de(t, 1, 1.7);
	const TURMA = [
		[
			52,
			30.6,
			20,
			POVO$1[0],
			{
				...EM_PE,
				be: [-50, 165],
				bd: [50, -165],
				cab: 6
			}
		],
		[
			68.5,
			30.4,
			20.5,
			POVO$1[2],
			{
				...EM_PE,
				bd: [16, -20],
				cab: -7
			}
		],
		[
			60.5,
			30.6,
			21,
			POVO$1[3],
			{
				...EM_PE,
				cab: 3
			}
		],
		[
			56.6,
			32.4,
			21.5,
			PAI,
			{
				...EM_PE,
				bd: [24, 60],
				cab: 8
			}
		],
		[
			72,
			32.6,
			20.5,
			UM_B,
			{
				...EM_PE,
				be: [-28, 128],
				cab: -8
			}
		],
		[
			48.4,
			32.8,
			21,
			UM_A,
			{
				...EM_PE,
				bd: [34, 20],
				cab: 9
			}
		]
	];
	const povo = [];
	if (ab > .2) for (const [n, [x, y, h, r, p]] of TURMA.entries()) povo.push(...figura(x, y + .2 * Math.sin(t * 1.4 + n), h, {
		...p,
		cab: (p.cab ?? 0) * chega
	}, {
		...r,
		rosto: 0,
		cheio: .42,
		vento: sopro$2(t, x)
	}));
	if (ab > .2) povo.push(...figura(66, 34 + 1.6 * chega, 22.5, {
		...EM_PE,
		be: [mix(-14, -34, chega), mix(-6, 20, chega)],
		bd: [16, mix(6, -150, chega)],
		cab: -8 * chega
	}, {
		...VELHA,
		rosto: 0,
		vento: sopro$2(t, 66)
	}), ...figura(61, 35 + 1.8 * chega, 13.5, {
		...EM_PE,
		be: [mix(-14, -38, chega), mix(-6, -34, chega)],
		cab: 9 * chega
	}, {
		...MENINO,
		rosto: 0,
		dedoE: chega > .5,
		vento: sopro$2(t, 61)
	}));
	const pa = [];
	const fora1 = [
		[-6, -14],
		[M - PX, -14],
		[M - PX, BY],
		[-6, BY]
	];
	const fora2 = [
		[M + PX, -14],
		[126, -14],
		[126, BY],
		[M + PX, BY]
	];
	const cima = [
		[M - PX - .3, -14],
		[M + PX + .3, -14],
		[M + PX + .3, 4.5],
		[M + PX * .6, 2.1],
		[M, TY],
		[M - PX * .6, 2.1],
		[M - PX - .3, 4.5]
	];
	for (const f of [
		fora1,
		fora2,
		cima
	]) pa.push({
		f,
		k: 0
	});
	for (let r = 0; r < 9; r++) {
		const y = -10 + r * 4.8;
		for (const l of [-1, 1]) {
			const x0 = y > TY ? PX + 2.4 : 0;
			pa.push({
				p: [[M + l * x0, y], [M + l * 62, y]],
				fino: true,
				t: 4
			});
			for (let k = 0; k < 6; k++) {
				const x = PX + 4 + k * 8.6 + r % 2 * 4.3;
				pa.push({
					p: [[M + l * x, y], [M + l * x, y + 4.8]],
					fino: true,
					t: 4
				});
			}
		}
	}
	const bat = [
		[M - PX, BY],
		[M - PX, 4.5],
		[M - PX * .6, 2.1],
		[M, TY],
		[M + PX * .6, 2.1],
		[M + PX, 4.5],
		[M + PX, BY]
	];
	pa.push({
		p: bat,
		e: 2.2,
		t: 5
	}, {
		p: bat,
		e: .8
	});
	const ch = [{
		f: [
			[-6, BY],
			[126, BY],
			[126, 64],
			[-6, 64]
		],
		k: 0
	}, {
		f: [
			[-6, BY],
			[126, BY],
			[126, 64],
			[-6, 64]
		],
		k: .2,
		t: 4
	}];
	const fx = [
		[M - PX, BY],
		[M + PX, BY],
		[M + PX * 3.5, 64],
		[M - PX * 3.5, 64]
	];
	ch.push({
		f: fx,
		k: .62 * luz,
		t: 1,
		v: true
	});
	const q = rnd(606);
	for (let k = 0; k < 150; k++) {
		const v = q();
		const y = 33 + v * 27;
		const x = M + (q() - .5) * (30 + 110 * v);
		const d = Math.abs(x - M) < PX * (1 + 2.5 * ((y - BY) / 32));
		ch.push({
			dot: [
				x,
				y,
				.14 + .3 * v
			],
			t: d && luz > .4 ? 3 : 4
		});
	}
	for (let k = 0; k < 10; k++) {
		const v = (1 - k / 10) ** 1.6;
		const y = 35 + v * 21;
		const s = mix(2, 10.5, v);
		const l = k % 2 ? 1 : -1;
		ch.push(...pegada(mix(60, 52, v) + 1.8 * Math.sin(k * .8) * v + l * s * .42, y, s, l, .1 * l + .1 * v));
	}
	const pt = [];
	for (const [x, y, h, sd, lu, an] of [
		[
			33.5,
			36,
			30,
			4,
			1,
			0
		],
		[
			87.5,
			36.5,
			31,
			9,
			1,
			0
		],
		[
			13,
			46,
			44,
			2,
			.6,
			1
		],
		[
			108,
			47,
			45,
			5,
			.6,
			0
		]
	]) pt.push(...pote(x, y, h, sd, .1 + lu * luz * .9, !!an));
	pt.push({
		f: roda(31, 54.6, 17, 16, 3),
		k: 0
	}, ...gargalo(20.5, 48.5, 17, 78, .45).map((v) => "f" in v && luz < .6 ? {
		...v,
		k: v.k * .5
	} : v));
	for (const [x, y, r2, n] of [
		[
			42,
			42,
			3,
			1
		],
		[
			79,
			44,
			3.6,
			2
		],
		[
			88,
			54,
			5,
			4
		],
		[
			36,
			46.5,
			2,
			5
		],
		[
			84,
			47.5,
			2,
			6
		],
		[
			96,
			50.5,
			2.6,
			7
		]
	]) pt.push(...cacoBarro(x, y, r2, n * 1.3, n + 30, luz > .6 ? 0 : 5));
	const fio = [];
	for (let k = 0; k < 16; k++) {
		const u = (k / 16 + t * 1.6) % 1;
		fio.push({
			dot: [
				101.5 - 4 * u,
				33.5 + 12 * u * u,
				.3
			],
			t: 2
		});
	}
	fio.push({
		p: [
			[101.5, 33.5],
			[99, 38],
			[97.8, 45]
		],
		c: true,
		fino: true
	});
	const po = [{
		f: [
			[M - PX, 5.5],
			[M + PX, 5.5],
			[M + PX * 3.1, 60],
			[M - PX * 3.1, 60]
		],
		k: .09 * luz,
		t: 1,
		v: true
	}];
	for (let k = 0; k < 46; k++) {
		const x = M + (q() - .5) * 66;
		const y = 4 + (q() * 50 + t * (.8 + q())) % 50;
		if (Math.abs(x - M) < PX * (1 + 1.9 * (y - TY) / 60)) po.push({
			dot: [
				x + .8 * Math.sin(t + k),
				y,
				.16 + .12 * q()
			],
			t: 2
		});
	}
	g.push({
		i: foraC,
		ferve: 0
	}, {
		i: povo,
		ferve: 2
	}, {
		i: pa,
		ferve: 0
	}, {
		i: ch,
		ferve: 0
	}, {
		i: pt,
		ferve: 0
	}, { i: fio }, { i: po });
	return {
		g,
		dia: 1,
		escuro: .62 - .2 * luz
	};
};
const deCima = (p, x, y, ap, t, z) => {
	const s = p.s * z;
	const fg = (k) => [60 + (x - 60) * (1 + k), 25 + (y - 25) * (1 + k)];
	const g = p.a + .07 * Math.sin(t * 2 + p.f) + .05 * ap * Math.sin(t * 9 + p.f);
	const ca = Math.cos(g);
	const sa = Math.sin(g);
	const at = (c, a, b) => [c[0] + (a * ca - b * sa) * s, c[1] + (a * sa + b * ca) * s];
	const pe = fg(0);
	const om = fg(.045);
	const ca2 = fg(.07);
	const o = [];
	const so = [
		[pe[0] - 1.1 * s, pe[1] + .9 * s],
		[pe[0] + .8 * s, pe[1] - 1.2 * s],
		[pe[0] + 3.2 * s, pe[1] + .6 * s],
		[pe[0] + 3 * s, pe[1] + 1.8 * s],
		[pe[0] + 1.5 * s, pe[1] + 2.2 * s]
	];
	o.push({
		f: so,
		k: 0
	});
	for (const k of [.5]) o.push({
		p: [[mix(so[0][0], so[1][0], k), mix(so[0][1], so[1][1], k)], [mix(so[4][0], so[2][0], k), mix(so[4][1], so[2][1], k)]],
		fino: true,
		t: 5
	});
	const E = .3;
	o.push(...uniao([-1, 1].map((l) => tubo([[...at(pe, .1, l * .55), .36 * s], [...at(pe, 1.05 + .2 * l * Math.sin(p.f), l * .6), .3 * s]])), {
		k: .8,
		e: E
	}));
	const ob = [-1, 1].map((l) => at(om, 0, l * 1.35));
	const l = p.f % 2 > 1 ? 1 : -1;
	const on = ob[l > 0 ? 1 : 0];
	const br = p.so ? [at(om, .7, l * 2.2), at(ca2, .35, l * .9)] : [at(on, mix(.5, 1.75, ap), l * mix(.3, .1, ap)), at(on, mix(.7, 3.5, ap), l * mix(.1, -.35, ap))];
	o.push(...uniao([tubo([
		[...ob[0], .72 * s],
		[...at(om, -.12, 0), .98 * s],
		[...ob[1], .72 * s]
	]), tubo([[...on, .62 * s], [
		mix(on[0], br[0][0], .7),
		mix(on[1], br[0][1], .7),
		.52 * s
	]])], {
		k: .42,
		e: E
	}));
	const dd = p.so ? [] : [tubo([[...br[1], .3 * s], [...at(br[1], .95 * ap + .3, 0), .15 * s]])];
	o.push(...uniao([tubo([[...br[0], .38 * s], [...br[1], .36 * s]]), ...dd], {
		k: .86,
		e: E
	}));
	if (p.c === 1) o.push(...uniao([tubo([[...at(ca2, -.2, 0), .75 * s], [...at(om, -1.3, 0), .62 * s]])], {
		k: .15,
		e: E,
		t: 0
	}));
	const R = .98 * s;
	o.push(...uniao([(d) => roda(ca2[0] + ca * .16 * s, ca2[1] + sa * .16 * s, R + d, 14)], p.c === 2 ? {
		k: .7,
		e: E,
		t: 1
	} : {
		k: .18,
		e: E,
		t: 0
	}));
	o.push({
		f: roda(...at(ca2, 1.05, 0), .24 * s, 7),
		k: .95
	});
	if (p.c !== 2) for (const k of [
		-2,
		-1,
		0,
		1,
		2
	]) {
		const w = k * .62;
		o.push({
			p: [at(ca2, -.25 + .18 * Math.cos(w), .2 * Math.sin(w)), at(ca2, .12 + .72 * Math.cos(w), .78 * Math.sin(w))],
			fino: true,
			t: 1
		});
	}
	else o.push({
		p: [
			at(ca2, .7, -.6),
			at(ca2, .2, 0),
			at(ca2, .7, .6)
		],
		c: true,
		apaga: true,
		fino: true
	});
	if (p.c === 3) o.push(...uniao([(d) => roda(...at(ca2, -.55, 0), .42 * s + d, 10)], {
		k: .2,
		e: E,
		t: 0
	}));
	return o;
};
const METADES = (() => {
	const q = rnd(1207);
	const o = [];
	for (const l of [-1, 1]) for (let c = 0; c < 6; c++) for (let r = 0; r < 7; r++) {
		const x = 60 + l * (14.5 + c * 8.6 + (q() - .5) * 3.4 + 1.2 * Math.sin(r * 1.3 + l));
		const y = -8 + r * 10.4 + c % 2 * 5.2 + (q() - .5) * 4;
		if (y > 63) continue;
		const ay = y + (q() - .5) * 22;
		o.push({
			x,
			y,
			a: Math.atan2(ay - y, -l * 60),
			c: q() < .35 ? 0 : q() < .5 ? 1 : 2,
			s: 1.75 + .25 * q(),
			f: q() * 9,
			quando: (l < 0 ? .3 : 1.15) + c * .1 + q() * .45,
			so: q() < .07
		});
	}
	o[9].c = 3;
	return o.sort((m, n) => Math.hypot(n.x - 60, (n.y - 25) * 1.4) - Math.hypot(m.x - 60, (m.y - 25) * 1.4));
})();
const partida = (t) => {
	const z = 1 + .16 * suave(t / 5.5);
	const re = 9 * suave((t - 2) / 2.6);
	const pt = (x, y) => [60 + (x - 60) * z, 25 + (y - 25) * z];
	const ch = [{
		f: [
			[-6, -14],
			[126, -14],
			[126, 64],
			[-6, 64]
		],
		k: .3,
		t: 5
	}];
	for (let k = -7; k <= 7; k++) ch.push({
		p: [pt(60 + k * 13, -30), pt(60 + k * 13, 80)],
		fino: true,
		t: 4
	}, {
		p: [pt(-60, 25 + k * 13), pt(180, 25 + k * 13)],
		fino: true,
		t: 4
	});
	const q = rnd(12);
	for (let k = 0; k < 50; k++) {
		const [x, y] = pt(q() * 124 - 2, q() * 76 - 12);
		ch.push({
			p: [[x, y], [x + q() * 2, y + (q() - .5) * 1.4]],
			fino: true,
			t: 5
		});
	}
	const cai = [];
	for (const [x, y, r2, n] of [
		[
			56.5,
			4,
			1.5,
			1
		],
		[
			64,
			47.5,
			1.9,
			2
		],
		[
			58,
			52,
			1.1,
			3
		],
		[
			61.5,
			-2,
			1.2,
			4
		],
		[
			66,
			1.5,
			.9,
			6
		]
	]) {
		const [a, b] = pt(x, y);
		cai.push(...cacoBarro(a, b, r2 * z, n, n + 50));
	}
	const M = [];
	const mw = 5.4 * z;
	const mh = 8.6 * z;
	const [mx, my] = pt(60, 25);
	const cx = (a, b) => [mx + a, my + b];
	const sm = [
		cx(-mw, mh),
		cx(mw, -mh),
		cx(mw + 5 * z, -mh + 3.4 * z),
		cx(mw + 5 * z, mh + 3.4 * z),
		cx(-mw + 5 * z, mh + 3.4 * z)
	];
	M.push({
		f: sm,
		k: 0
	});
	for (let k = 0; k < 9; k++) M.push({
		p: [cx(mw, -mh + k * mh / 4.2), cx(mw + 4.9 * z, -mh + k * mh / 4.2 + 3.3 * z)],
		fino: true,
		t: 5
	}, ...k < 5 ? [{
		p: [cx(-mw + k * mw / 2.2, mh), cx(-mw + k * mw / 2.2 + 4.9 * z, mh + 3.3 * z)],
		fino: true,
		t: 5
	}] : []);
	const top = [
		cx(-mw, -mh),
		cx(mw, -mh),
		cx(mw, mh),
		cx(-mw, mh)
	];
	M.push({
		f: top,
		k: 0
	}, {
		f: top,
		k: .4,
		t: 0
	}, {
		p: [...top, top[0]],
		e: .8
	});
	for (const l of [-1, 1]) M.push({
		p: Array.from({ length: 19 }, (_, n) => cx(l * (mw - (n % 2 ? 1.3 : .5) * z), -mh + .6 * z + n * (mh * 2 - 1.2 * z) / 18)),
		t: 2
	}, {
		p: Array.from({ length: 11 }, (_, n) => cx(-mw + .6 * z + n * (mw * 2 - 1.2 * z) / 10, l * (mh - (n % 2 ? 1.3 : .5) * z))),
		t: 2
	});
	M.push({
		p: roda(mx, my, 3.1 * z, 22),
		fino: true
	});
	const d = .92 * z;
	const df = [
		[-d, -d],
		[d, -d],
		[d, d],
		[-d, d]
	].map(([a, b]) => [mx + a * .94 - b * .34, my + a * .34 + b * .94]);
	M.push({
		f: [
			[mx - d, my + d],
			[mx + d, my - d],
			[mx + 2.6 * d, my + .4 * d],
			[mx + 1.2 * d, my + 2 * d]
		],
		k: 0
	}, {
		f: df,
		k: 0
	}, {
		f: df,
		k: 1,
		t: 3
	}, {
		p: [...df, df[0]],
		e: .35
	}, {
		f: roda(mx, my, .36 * d, 9),
		k: 0
	});
	const G = [];
	for (const p of METADES) {
		const l = p.x < 60 ? -1 : 1;
		const passo = re > .1 && t < 4.6 ? .35 * Math.sin(t * 8 + p.f) : 0;
		const [x, y] = pt(p.x + l * re * (.75 + .05 * (p.f % 5)), p.y + passo * .4);
		if (x < -9 || x > 129 || y < -17 || y > 67) continue;
		G.push(...deCima(p, x, y, salta(t, p.quando, p.quando + .35), t, z));
	}
	const ce = {
		g: [
			{
				i: ch,
				ferve: 0
			},
			{
				i: cai,
				ferve: 0
			},
			{
				i: G,
				ferve: 2,
				treme: .1
			},
			{
				i: M,
				ferve: 3,
				treme: .07
			}
		],
		dia: 1
	};
	ce.b = [{
		w: ["ele"],
		x: 26,
		y: 4,
		tx: 40,
		ty: 20,
		s: 1.35,
		k: salta(t, .8, 1.1) * (1 - de(t, 3.1, 3.35))
	}, {
		w: ["ele"],
		x: 95,
		y: 6,
		tx: 80,
		ty: 22,
		s: 1.35,
		k: salta(t, 1.7, 2) * (1 - de(t, 3.3, 3.55))
	}];
	return ce;
};
const pequenoDemais = (t) => {
	const c = cidadeDia(t + 20, {
		p: [
			6.5,
			2.1,
			3.6
		],
		yaw: -4,
		pitch: 3,
		f: 62
	}, {
		so: true,
		semMesa: true
	}).cena;
	const CAIU = .32;
	const POS = 1.9;
	const Y = 38;
	const cai = t < CAIU ? 1 - (t / CAIU) ** 2 : 0;
	const tre = t > CAIU && t < .77 ? .9 * Math.exp(-(t - CAIU) * 9) * Math.sin((t - CAIU) * 60) : 0;
	const m = [...chaoDia(48)];
	const top = [
		[31, Y],
		[89, Y],
		[95, 46.5],
		[25, 46.5]
	];
	const fr = [
		[25, 46.5],
		[95, 46.5],
		[95, 50],
		[25, 50]
	];
	m.push({
		f: [
			[30, 62],
			[100, 62],
			[112, 57],
			[98, 53],
			[30, 53]
		],
		k: 0
	});
	for (let k = 0; k < 15; k++) m.push({
		p: [[32 + k * 5, 53.5], [38 + k * 5, 61]],
		fino: true,
		t: 5
	});
	for (const x of [31, 84]) m.push({
		f: [
			[x, 50],
			[x + 5.4, 50],
			[x + 5, 64],
			[x + .4, 64]
		],
		k: 0
	}, {
		f: [
			[x, 50],
			[x + 5.4, 50],
			[x + 5, 64],
			[x + .4, 64]
		],
		k: .4,
		t: 5
	}, { p: [[x, 50], [x + .4, 64]] }, { p: [[x + 5.4, 50], [x + 5, 64]] });
	m.push({
		f: top,
		k: 0
	}, {
		f: top,
		k: .42,
		t: 5
	}, {
		p: [...top, top[0]],
		e: .8
	}, {
		f: fr,
		k: 0
	}, {
		f: fr,
		k: .2,
		t: 5
	}, {
		p: [...fr, fr[0]],
		e: .7
	}, {
		p: Array.from({ length: 45 }, (_, n) => [25.6 + n * 1.565, Y + (n % 2 ? 11.2 : 9.4)]),
		t: 1
	});
	const cy = 42.2 - cai * 9;
	const ti = 5 - 9 * cai;
	const K = gargalo(60, cy + 1.2, 41, ti, .27);
	const gr = [];
	if (t > CAIU) {
		const u = 1 - Math.exp(-(t - CAIU) * 1.6);
		gr.push(...graos(46, 45.6, 12 * u, 3 * u, 3), ...graos(66, 45.8, 8 * u, 2 * u, 5), ...graos(51, 60.5, 8 * u, 2.6 * u, 7));
		for (let n = 0; n < 26; n++) {
			const v = (n / 26 + t * 1.5) % 1;
			const a = n % 3;
			gr.push({
				dot: [
					[
						50,
						51.6,
						52.4
					][a] + .4 * Math.sin(n * 7),
					46 + 15 * v * v,
					.34
				],
				t: 3
			});
		}
		gr.push({
			p: [
				[51.2, 46],
				[51.4, 52],
				[51.3, 58.5]
			],
			t: 1,
			e: .5
		});
	}
	const po = [];
	const s = t - CAIU;
	if (s > 0 && s < .9) for (let n = 0; n < 16; n++) {
		const x = 60 + (n % 2 ? 1 : -1) * (30 + n / 16 * 20 + s * 16 * (.5 + n % 5 / 5));
		po.push({
			f: roda(x, 44.5 - s * 5 * (n % 3 / 2), 1 + 3 * s, 9, .8 + 2.2 * s),
			k: .5 * (1 - s / .9),
			t: 1,
			v: true
		});
	}
	const vai = suave((t - .62) / .7);
	const lado = (x, d, h, r2, y) => {
		const X = x - d * 3.4 * vai;
		const g = x + d * 13;
		return figura(X, y, h, {
			le: [-14 - 6 * (1 - vai), -2],
			ld: [16 + 6 * (1 - vai), 2],
			be: [d * 40 - 30 * vai, d * 60 - 20 * vai],
			bd: [d * 40 + 20 * vai, d * 60],
			inc: d * mix(17, 1, vai),
			cab: d * mix(2, 7, vai)
		}, {
			...r2,
			rosto: d,
			vento: sopro$2(t, x),
			...vai < .02 ? {
				pegaE: [
					g,
					cy - 1.5,
					-d
				],
				pegaD: [
					g + d * 2.5,
					cy - 5.5,
					-d
				]
			} : {}
		});
	};
	const estica = suave((t - .95) / .85) * (1 - suave((t - 2.05) / .6));
	const VX = 101;
	const dx = 84.5;
	const dy = 44;
	const S = 1.9;
	const larga = t > 2.02;
	const nao = de(t, 3.15, 3.35) * (1 - de(t, 4.3, 4.5));
	const olhaC = de(t, 2.2, 2.45) * (1 - de(t, 2.65, 2.85));
	const olhaD = de(t, 2.7, 2.9) * (1 - de(t, 3.05, 3.25));
	const w = Math.sin((t - 3.2) * 8.5);
	const maoV = [mix(92, 86.1, estica), mix(47, 41.6 - 3 * (1 - cl((t - .95) / .85)), estica)];
	const hs = [];
	const velha = figura(VX, 64, 50, {
		...EM_PE,
		be: [-30, -70],
		bd: [10, -40 * (1 - estica)],
		inc: -13 * estica - 2,
		cab: -8 * olhaC * -1 - 15 * olhaD - 8 * estica + 9 * nao * w
	}, {
		...VELHA,
		rosto: nao > .5 ? w > .35 ? 0 : -1 : -1,
		vento: sopro$2(t, VX),
		...estica > .02 ? { pegaE: [
			maoV[0],
			maoV[1],
			-1
		] } : {}
	}, hs);
	const mao = hs[0] ?? maoV;
	const giroD = junta$1(gx(24), gy(-30));
	const di = t < POS && !larga ? dado(mao[0] - 1, mao[1] + 1.2, S, giroD) : [];
	const no2 = t >= POS || larga ? [
		{
			f: roda(dx, 43.8, 4.4, 16, 3.6),
			k: 0
		},
		{
			f: [
				[83.5, 45.4],
				[85.9, 43.4],
				[89.5, 45],
				[87.5, 46.4]
			],
			k: 0
		},
		...dado(dx, dy, S, giroD)
	] : [];
	const kid = figura(16.5, 63.5, 34, {
		...EM_PE,
		inc: 7,
		cab: 4 + 3 * olhaD
	}, {
		...MENINO,
		rosto: 1,
		vento: sopro$2(t, 19),
		pegaD: [
			28.6,
			43.2,
			-1
		],
		pegaE: [
			25.6,
			46.4,
			-1
		]
	});
	const atras = [];
	for (const [n, [x, h]] of [
		[4, 45],
		[22, 47],
		[38, 43],
		[75, 44],
		[91, 47],
		[116, 46]
	].entries()) atras.push(...figura(x, 53 + n % 2, h, {
		...EM_PE,
		cab: (x < 60 ? 1 : -1) * (6 + 4 * olhaD),
		inc: x < 60 ? 3 : -3
	}, {
		...POVO$1[n % 4],
		rosto: x < 60 ? 1 : -1,
		vento: sopro$2(t, x)
	}));
	const g = [
		{
			i: longe$1(atras, 5),
			ferve: 3
		},
		{
			i: [...lado(8, 1, 45, UM_A, 58), ...lado(113, -1, 45, UM_B, 58)],
			ferve: 2
		},
		{
			i: m,
			ferve: 0,
			dy: tre
		},
		{
			i: K,
			ferve: 4,
			dy: tre
		},
		{ i: gr },
		{ i: po },
		{
			i: no2,
			ferve: 3,
			treme: .06
		},
		{
			i: [
				...kid,
				...velha,
				...di
			],
			ferve: 2
		}
	];
	c.g.push(...g);
	return c;
};
// src/ui/conto/casafeita2.ts
const TAU$5 = Math.PI * 2;
const mesmaCorda = (t) => {
	const c = cidadeDia(t + 30, {
		p: [
			-3,
			3.4,
			75.5
		],
		yaw: 11,
		pitch: 8,
		f: 58
	}, {
		so: true,
		casa: morroCortado(t),
		ceu: ceuDia(t + 6, {
			sol: [
				22,
				2,
				4
			],
			passaros: [[
				30,
				12,
				5,
				1.2,
				2.4
			]]
		})
	}).cena;
	const Y = 55;
	const an = (s) => 7.5 * suave((s - 1.05) / 1.5) + 7.5 * suave((s - 3.45) / 1.6);
	const X = an(t);
	const forca = (s) => Math.max(de(s, .25, .5) * (1 - de(s, 2.3, 2.7)), de(s, 2.85, 3.1) * (1 - de(s, 5, 5.4)));
	const F = forca(t);
	const vel = (an(t + .05) - an(t - .05)) / .1;
	const bx = -4 + X * .8;
	const W = 33;
	const H = 25;
	const i = [...chaoDia(46)];
	i.push({
		f: [
			[-6, 46],
			[126, 46],
			[126, 64],
			[-6, 64]
		],
		k: 0
	}, {
		f: [
			[-6, 46],
			[126, 46],
			[126, 64],
			[-6, 64]
		],
		k: .24,
		t: 5
	}, {
		p: [[-6, 46], [126, 46]],
		fino: true,
		t: 5
	});
	const q = rnd(88);
	for (let k = 0; k < 30; k++) {
		const x = (q() * 140 - X * .15 + 140) % 140 - 8;
		const y = 47.5 + q() * 14;
		i.push({
			p: [[x, y], [x + 1.5 + q() * 2, y + .1]],
			fino: true,
			t: 5
		});
	}
	for (const y of [57.5, 58.8]) i.push({
		p: [[-6, y], [bx + W - 6, y]],
		apaga: true,
		e: .6
	});
	const ro = [];
	const R0 = 2.35;
	const EIXO = [.72, -.69];
	const tronco = (x, y, g, l = 11) => {
		const N = [-EIXO[1], EIXO[0]];
		const bx2 = x + EIXO[0] * l;
		const by2 = y + EIXO[1] * l;
		const cn = (a, u = 0) => {
			const c0 = Math.cos(a) * R0 * .8;
			const s0 = Math.sin(a) * R0;
			return [x + EIXO[0] * u + c0 * .92 + s0 * .12, y + EIXO[1] * u + s0 + c0 * .18];
		};
		const w = (m, u) => [x + EIXO[0] * u + N[0] * R0 * m, y + EIXO[1] * u + N[1] * R0 * m];
		const corpo = [
			w(-.95, 0),
			w(-1, l * .5),
			w(-.93, l),
			[bx2 + .9, by2 - .4],
			w(.93, l),
			w(1.02, l * .45),
			w(.95, 0)
		];
		const o = [
			{
				f: corpo,
				k: 0
			},
			{
				f: corpo,
				k: .34,
				t: 0
			},
			{
				f: [
					w(.1, 0),
					w(.1, l),
					w(.95, l),
					w(.95, 0)
				],
				k: .2,
				x: true
			}
		];
		for (let k = 0; k < 6; k++) {
			const a = ((g + k * TAU$5 / 6) % TAU$5 + TAU$5) % TAU$5;
			if (a < Math.PI) {
				const m = -Math.cos(a) * .86;
				o.push({
					p: [
						w(m, .8 + k % 3 * 1.1),
						w(m * 1.04, l * .5),
						w(m, l - .5 - k % 2 * 2)
					],
					c: true,
					fino: true,
					t: 1
				});
				if (k === 1) o.push({
					p: roda(...w(m * .8, l * .42), .75, 8, .5),
					fino: true,
					t: 1
				});
			}
		}
		o.push({
			p: [...corpo],
			e: .55
		});
		const p = Array.from({ length: 19 }, (_, k) => cn(k / 18 * TAU$5));
		const an = (r) => p.map(([a, b], k) => {
			const q = 1 + .08 * Math.sin(k / 18 * TAU$5 * 3 - g * 3);
			return [x + .2 + (a - x) * r * q, y + (b - y) * r * q];
		});
		o.push({
			f: p,
			k: 0
		}, {
			f: p,
			k: .9,
			t: 1
		}, {
			p,
			e: .6
		}, {
			p: an(.68),
			c: true,
			apaga: true,
			fino: true
		}, {
			p: an(.36),
			c: true,
			apaga: true,
			fino: true
		}, {
			p: [[x + .2, y], [x + .2 + Math.cos(g) * R0 * .75, y + Math.sin(g) * R0 * .9]],
			apaga: true,
			fino: true
		});
		return o;
	};
	const giro = X * .4 / R0;
	const base = 54.25;
	for (let k = 0; k < 7; k++) {
		const x = -24 + k * 7.4 + X * .4 + 2;
		if (x < bx + W - 8) ro.push(...tronco(x + 12, base, giro + k));
	}
	const T = 51.9;
	const a = bx - 8;
	const b = bx + W - 8;
	const fr = [
		[a, T],
		[a, 26.9],
		[b, 26.9],
		[b, T]
	];
	const pr = 9;
	const top = [
		[a, 26.9],
		[a + pr, 21.4],
		[b + pr, 21.4],
		[b, 26.9]
	];
	const ld = [
		[b, T],
		[b, 26.9],
		[b + pr, 21.4],
		[b + pr, 46.4]
	];
	const tre = vel > 2 ? .22 * Math.sin(t * 41) : F > .4 && vel < 1 ? .12 * Math.sin(t * 60) : 0;
	const bl = [
		{
			f: fr,
			k: 0
		},
		{
			f: fr,
			k: .42,
			t: 0
		},
		{
			f: top,
			k: 0
		},
		{
			f: top,
			k: .8,
			t: 1
		},
		{
			f: ld,
			k: 0
		},
		{
			f: ld,
			k: .16,
			t: 5
		}
	];
	for (let k = 0; k < 26; k++) {
		const x = a + 1 + q() * (b - a - 4);
		const y = 50.9 - q() * 23;
		bl.push({
			p: [[x, y], [x + 1.2 + q() * 1.6, y - 1.2 - q()]],
			apaga: true,
			fino: k % 3 > 0,
			e: .4
		});
	}
	for (let k = 0; k < 9; k++) bl.push({
		p: [[b + 1, 49.9 - k * 2.6], [b + pr - 1, 44.9 - k * 2.6]],
		fino: true,
		t: 5
	});
	for (let k = 0; k < 8; k++) bl.push({
		p: [[a + 3 + k * 4.2, 27.2], [a + 3 + k * 4.2, 29.9]],
		apaga: true,
		e: .9
	});
	bl.push({
		p: [...fr, fr[0]],
		e: .9
	}, {
		p: [...top, top[0]],
		e: .7
	}, {
		p: [...ld, ld[0]],
		e: .7
	});
	const cy = T - H * .42;
	bl.push({
		p: [
			[a, cy],
			[b, cy],
			[b + pr, 35.9]
		],
		e: 1.7,
		apaga: true
	}, {
		p: [
			[a, cy],
			[b, cy],
			[b + pr, 35.9]
		],
		e: .9
	});
	const no = [b + pr * .55, 38.3];
	const passo = X * .36;
	const LISTA = [
		[
			69,
			33,
			UM_A
		],
		[
			78.5,
			32,
			POVO$1[2]
		],
		[
			88.5,
			34,
			PAI
		],
		[
			98.5,
			32,
			UM_B
		],
		[
			108.5,
			34,
			POVO$1[3]
		],
		[
			118.5,
			32.5,
			POVO$1[0]
		]
	];
	const my = (x) => mix(no[1], 33.5, cl((x - no[0]) / 30)) + (1 - F) * 2.2 * Math.sin((x - no[0]) / (126 - no[0]) * Math.PI);
	const gente = [];
	const frente = [];
	const corpo = (x, h, r, n) => {
		const p = Math.sin(passo + n % 2 * Math.PI * 0 + .4);
		const f = mix(.35, 1, F);
		const po = {
			le: [-34 * f + 14 * p, -18 * f - 20 * Math.max(0, p) - 6],
			ld: [30 * f - 14 * p, 8 * f - 20 * Math.max(0, -p)],
			be: [-20, -10],
			bd: [30, 60],
			inc: 6 + 17 * f + 1.5 * Math.sin(t * 9 + n) * F,
			cab: -4 - 6 * F
		};
		const y = Y - .7 * (n % 2);
		return figura(x + X * .12, y, h, po, {
			...r,
			rosto: 1,
			vento: -.3 * F + sopro$2(t, x),
			pegaE: [
				x + X * .12 - 3.2,
				my(x - 3.2),
				1
			],
			pegaD: [
				x + X * .12 + 5,
				my(x + 5),
				1
			]
		});
	};
	LISTA.forEach(([x, h, r], n) => {
		i.push(...sombraNoChao(x + X * .12, Y - .7 * (n % 2), h * .8));
		(n % 2 ? gente : frente).push(...corpo(x, h, r, n));
	});
	const rope = [];
	for (let x = no[0]; x <= 128; x += 6) rope.push([x, my(x) + (F > .4 ? .12 * Math.sin(t * 50 + x) : 0)]);
	const corda = [{
		p: rope,
		c: true,
		e: 1.5,
		apaga: true
	}, {
		p: rope,
		c: true,
		e: .75
	}];
	for (let k = 0; k + 1 < rope.length; k++) corda.push({
		p: [[rope[k][0] + 1, rope[k][1] - .3], [rope[k][0] + 1.8, rope[k][1] + .3]],
		apaga: true,
		fino: true
	});
	const kx = 57.2 + X * .12 + 2.6 * de(t, 1.6, 2) * (1 - de(t, 2.5, 3));
	const cai = de(t, 1.25, 1.5) * (1 - de(t, 2.05, 2.5));
	const ergue = Math.sin(cl((t - 1.95) / .6) * Math.PI);
	const pk = mistura({
		le: [-36, -20],
		ld: [32, 10],
		be: [60, 80],
		bd: [60, 80],
		inc: 22,
		cab: -6
	}, {
		le: [58, 74],
		ld: [76, 96],
		be: [-50, -20],
		bd: [-30, -10],
		inc: -24,
		cab: 14
	}, cai);
	const kid = figura(kx - 1.5 * cai, 57.2 - 3.4 * ergue, 20, {
		...pk,
		inc: (pk.inc ?? 0) - 6 * ergue
	}, {
		...MENINO,
		rosto: 1,
		vento: -.2 + sopro$2(t, kx),
		...cai < .25 && ergue < .3 ? {
			pegaE: [
				kx + 2,
				my(kx + 2) + .2,
				1
			],
			pegaD: [
				kx + 5.6,
				my(kx + 5.6) + .2,
				1
			]
		} : {}
	});
	i.push(...sombraNoChao(kx, 57.2, 16));
	if (ergue > .02 || cai > .5) frente.splice(0, frente.length, ...figura(68 + X * .12, Y, 33, {
		le: [-24, -8],
		ld: [24, 4],
		be: [-60, -30],
		bd: [40, 70],
		inc: -10 * de(t, 1.6, 1.95) * (1 - de(t, 2.5, 2.8)) + 6,
		cab: -8
	}, {
		...UM_A,
		rosto: de(t, 1.6, 1.8) * (1 - de(t, 2.5, 2.7)) > .5 ? -1 : 1,
		vento: sopro$2(t, 50),
		pegaE: [
			kx + .5,
			42.5 - 3.2 * ergue + 3 * cai,
			-1
		],
		pegaD: [
			73 + X * .12,
			my(73),
			1
		]
	}), ...LISTA.flatMap(([x, h, r], n) => n % 2 || !n ? [] : corpo(x, h, r, n)));
	const poe = suave((t - .2) / .8);
	const vx = bx + W + 11 + 1.5 * de(t, 2.4, 3);
	const tx = bx + W + mix(6, 1.8, poe);
	const velha = figura(vx, 60.4, 30, {
		le: [-14, 84],
		ld: [-3, 88],
		be: [-40, -60],
		bd: [-40, -60],
		inc: -26 + 7 * poe,
		cab: 6
	}, {
		...VELHA,
		rosto: -1,
		vento: sopro$2(t, vx),
		pegaE: [
			tx + 3.6,
			53.6,
			-1
		],
		pegaD: [
			tx + 6.6,
			51.6,
			-1
		]
	});
	const po = [];
	if (vel > 2) for (let k = 0; k < 14; k++) {
		const u = (t * 2.2 + k * .37) % 1;
		po.push({
			f: roda(a + k / 14 * 39 - 4 * u, 57 - 4 * u * (k % 3) * .5, .6 + 2.2 * u, 8, .5 + 1.5 * u),
			k: .4 * (1 - u),
			t: 1,
			v: true
		});
	}
	c.g.push({
		i,
		ferve: 0
	}, {
		i: ro,
		ferve: 3
	}, {
		i: [...bl],
		ferve: 4,
		dy: tre
	}, {
		i: gente,
		ferve: 2
	}, { i: corda }, {
		i: [...kid, ...frente],
		ferve: 2
	}, {
		i: tronco(tx + 1.4, 58.2, .4, 13),
		ferve: 3
	}, {
		i: velha,
		ferve: 2
	}, { i: po });
	return c;
};
const LONGE_ = {
	p: [
		-16,
		50,
		33
	],
	yaw: 7,
	pitch: -12.5,
	f: 88
};
const osAnos = (t) => {
	const p1 = suave((t - 1.9) / .85);
	const p2 = suave((t - 4.3) / .85);
	const idade = p1 + p2;
	const noite = Math.max(Math.sin(Math.PI * cl((t - 1.9) / .85)), Math.sin(Math.PI * cl((t - 4.3) / .85)));
	const alt = idade <= 1 ? .5 * p1 : .5 + .5 * p2;
	const T = t + idade * 6;
	const sx = p1 > 0 && p1 < 1 ? mix(58, 170, p1) : p2 > 0 && p2 < 1 ? mix(58, 170, p2) : 58;
	const volta2 = p1 > .5 && p1 < 1 ? mix(-60, 58, (p1 - .5) * 2) : p2 > .5 && p2 < 1 ? mix(-60, 58, (p2 - .5) * 2) : sx;
	const solY = -1.5 + 6 * Math.abs((volta2 - 58) / 80);
	let sil = [];
	let ips = [];
	const c = cidadeDia(T, LONGE_, {
		so: true,
		semMesa: false,
		casa: (R) => {
			sil = silhuetaCasa(R);
			ips = quinaCasa(R);
			return obraNoFim({
				alt,
				t
			})(R);
		},
		ceu: [
			...noite > .45 ? ceu(T, {
				ate: 22,
				esc: 1.2
			}) : sol(volta2, solY, 3.4, t),
			...nuvens(T * 2 + 62),
			...passaros(t, 20, 4, 5, 1.2, 4)
		]
	}).cena;
	const i = [];
	if (alt < .99) i.push(...[[...sil, sil[0]], ...ips].flatMap((l) => pontilhado(l, 1, 2.2, .5, 2)));
	const ch = [
		[-6, 45.5],
		[8, 46],
		[26, 46.8],
		[40, 49],
		[52, 54],
		[60, 64],
		[-6, 64]
	];
	const g = [
		{
			f: ch,
			k: 0
		},
		{
			f: ch,
			k: .34,
			t: 5
		},
		{
			p: ch.slice(0, 6),
			c: true,
			e: .8
		}
	];
	const q = rnd(52);
	for (let k = 0; k < 34; k++) {
		const x = -4 + q() * 54;
		const y = 47.5 + (x > 36 ? (x - 36) * .5 : 0) + q() * 11;
		const v = .4 * Math.sin(t * 2.4 + x * .2);
		g.push({
			p: [
				[x - .7, y - 1.2],
				[x, y],
				[x + .3 + v, y - 1.9]
			],
			c: true,
			fino: true,
			t: 1
		});
	}
	const ah = idade <= 1 ? mix(15.5, 38, p1) : mix(38, 53, p2);
	const cp = idade <= 1 ? mix(0, 10.5, p1) : mix(10.5, 21, p2);
	const ax = 13;
	const h = idade <= 1 ? mix(15.5, 22.5, p1) : mix(22.5, 27, p2);
	const px = 33;
	g.push(...sombraNoChao(px, 48.4, h * .7), ...cp > 4 ? [{
		f: roda(25, 51.5, cp * 1.1, 16, 2.4),
		k: 0
	}] : sombraNoChao(ax, 47.6, 9, .7));
	const ele = figura(px, 48.4, h, idade < .5 ? {
		...EM_PE,
		bd: [mix(20, 112, de(t, .5, 1) * (1 - de(t, 1.6, 1.9))), mix(10, 116, de(t, .5, 1) * (1 - de(t, 1.6, 1.9)))]
	} : idade < 1.5 ? {
		...EM_PE,
		be: [-12, -4],
		bd: [14, 8],
		cab: 5
	} : {
		...EM_PE,
		le: [-8, -4],
		be: [-46, 44],
		cab: 5 * Math.sin(t * 1.1)
	}, {
		...idade < .5 ? MENINO : {
			...MENINO,
			crianca: false,
			saia: idade < 1.5 ? .09 : .12,
			listras: idade < 1.5 ? 1 : 2
		},
		rosto: 2,
		vento: sopro$2(t, 33) * 1.4
	});
	const crn = idade < .5 ? 1 : 0;
	const hy = 48.4 - h * mix(.885, .815, crn);
	const hr = h * mix(.074, .1, crn);
	const fx = (b) => ele.push(...b);
	const pontas9 = [0, 1].map((n) => Array.from({ length: 6 }, (_, k) => {
		const u = k / 5;
		return [
			px - hr * .8 - (2.6 + .8 * crn + .5 * n) * u,
			hy - .3 + u * (-.5 + 2.9 * n) + u * .6 * Math.sin(t * 5.2 - u * 4 + n * 1.3),
			mix(.26, .42, u)
		];
	}));
	for (const p of pontas9) fx([{
		f: tubo(p)(.5),
		k: 0
	}]);
	fx([
		{
			f: roda(px, hy - .15, hr * 1.02, 16, hr * 1.12),
			k: 0
		},
		{
			f: roda(px, hy - .15, hr * .98, 16, hr * 1.08),
			k: 0
		},
		{
			p: roda(px, hy - .15, hr, 18, hr * 1.1),
			fino: true
		}
	]);
	const tira = [
		[px - hr * 1.02, hy - .62],
		[px, hy - .46],
		[px + hr * 1.02, hy - .62],
		[px + hr * 1.02, hy + 0],
		[px, hy + .2],
		[px - hr * 1.02, hy + 0]
	];
	fx([{
		f: tira.map(([a, b], k) => [a, b + (k < 3 ? -.22 : .22)]),
		k: 0
	}, {
		f: tira,
		k: 1,
		t: 3
	}]);
	for (const p of pontas9) fx([{
		f: tubo(p)(0),
		k: 1,
		t: 3
	}]);
	fx([{
		f: roda(px - hr * .95, hy - .25, .42, 8),
		k: 1,
		t: 3
	}]);
	c.g.push({
		i,
		ferve: 0
	}, {
		i: g,
		ferve: 0
	}, {
		i: arvore(ax, 47.6, ah, cp, t),
		ferve: 3
	}, {
		i: ele,
		ferve: 2
	});
	c.dia = 1 - .85 * noite;
	return c;
};
const luzEntra = (t) => {
	const SAI = 2.1;
	const CHAO = 2.5;
	const luz = de(t, SAI, 2.3200000000000003);
	const bate = [.7, 1.5].map((b) => t >= b ? Math.exp(-(t - b) * 6) : 0).reduce((a, b) => a + b, 0);
	const g = [];
	const BX = 60;
	const BY = 2.5;
	const BR = 9.4;
	const cl1 = luz > .4 ? 5 : 4;
	const teto = [
		[26, 10],
		[94, 10],
		[128, -16],
		[-8, -16]
	];
	const fundoP = [
		[26, 10],
		[94, 10],
		[94, 39],
		[26, 39]
	];
	const esq = [
		[26, 10],
		[26, 39],
		[-14, 66],
		[-14, -18]
	];
	const dir = [
		[94, 10],
		[94, 39],
		[134, 66],
		[134, -18]
	];
	const ch = [
		[26, 39],
		[94, 39],
		[134, 66],
		[-14, 66]
	];
	const s = [];
	const face = (f, k) => s.push({
		f,
		k: 0
	}, ...k * luz > .01 ? [{
		f,
		k: k * luz,
		t: 5
	}] : []);
	face(teto, .05);
	face(fundoP, .13);
	face(esq, .2);
	face(dir, .08);
	face(ch, .22);
	const li = (p, o = {}) => s.push({
		p,
		fino: !o.e,
		t: cl1,
		...o
	});
	for (let k = 1; k < 7; k++) {
		const y = 10 + 29 * k / 7;
		li([[26, y], [94, y]]);
		const u = k / 7;
		li([[26, y], [-14, mix(-18, 66, u)]]);
		li([[94, y], [134, mix(-18, 66, u)]]);
	}
	for (let r = 0; r < 7; r++) for (let k = 0; k < 7; k++) {
		const x = 26 + (k + r % 2 * .5 + .3) * 68 / 7;
		if (x < 93) li([[x, 10 + 29 * r / 7], [x, 10 + 29 * (r + 1) / 7]]);
	}
	for (let r = 0; r < 7; r++) for (const w of [
		.2,
		.48,
		.8
	]) for (const l of [0, 1]) {
		const u = w + r % 2 * .12;
		const x = l ? mix(94, 134, u) : mix(26, -14, u);
		const a = mix(10, -18, u);
		const b = mix(39, 66, u);
		li([[x, mix(a, b, r / 7)], [x, mix(a, b, (r + 1) / 7)]]);
	}
	for (let k = 1; k < 6; k++) {
		li([[26 + 68 * k / 6, 39], [-14 + 148 * k / 6, 66]]);
		li([[26 + 68 * k / 6, 10], [-8 + 136 * k / 6, -16]]);
	}
	for (const u of [.18, .45]) li([[mix(26, -14, u), mix(39, 66, u)], [mix(94, 134, u), mix(39, 66, u)]]);
	for (const f of [
		[[26, 10], [94, 10]],
		[[26, 39], [94, 39]],
		[[26, 10], [26, 39]],
		[[94, 10], [94, 39]],
		[[26, 10], [-14, -18]],
		[[94, 10], [134, -18]],
		[[26, 39], [-14, 66]],
		[[94, 39], [134, 66]]
	]) li(f, {
		e: .5,
		t: luz > .4 ? 1 : 5
	});
	const N = 13;
	for (let k = 0; k < N; k++) {
		const u = k / 12;
		const x = mix(84, 66.5, u) + (k < 0 ? 0 : 0);
		const y = mix(39, 8.8, u);
		const w = mix(6.4, 4.2, u);
		const f = [
			[x - w / 2, y],
			[x + w / 2, y],
			[x + w / 2 - .8, y + 1.5],
			[x - w / 2 + .8, y + 1.5]
		];
		s.push({
			f,
			k: 0
		}, {
			f,
			k: .18 + .55 * luz,
			t: luz > .4 ? 1 : 5
		}, {
			p: [...f, f[0]],
			t: luz > .4 ? 2 : 5
		});
	}
	g.push({
		i: s,
		ferve: 0
	});
	const b = [];
	const boca = roda(BX, BY, BR, 26, BR * .42);
	const dentro = roda(BX, 1.6, BR * .9, 26, BR * .35);
	if (luz > 0) {
		b.push({
			f: boca,
			k: 0
		}, {
			f: boca,
			k: .5 * luz,
			t: 5
		}, {
			f: dentro,
			k: 1 * luz,
			t: 9
		}, {
			p: boca,
			e: .9
		});
		for (let k = 0; k < 16; k++) {
			const a = k / 16 * TAU$5;
			b.push({
				p: [[BX + Math.cos(a) * BR * 1.06, BY + Math.sin(a) * BR * .45], [BX + Math.cos(a) * BR * (1.25 + .1 * (k % 2)), BY + Math.sin(a) * BR * .54]],
				fino: true,
				t: 2
			});
		}
	} else {
		b.push({
			f: boca,
			k: .1,
			t: 4
		}, {
			p: boca,
			t: 5,
			e: .4
		});
		const n = t < .7 ? 0 : t < 1.5 ? 9 : 26;
		for (let k = 0; k < n; k++) b.push({
			p: [boca[k], boca[k + 1]],
			e: .35 + .5 * bate
		});
		for (const a of [
			.6,
			2.4,
			4.1
		]) b.push({
			p: [[BX, BY], [BX + Math.cos(a) * BR, BY + Math.sin(a) * BR * .42]],
			fino: true,
			t: 5
		});
	}
	g.push({
		i: b,
		ferve: 2
	});
	const RX = 24;
	const RY = 7;
	const CY = 50;
	const l = [];
	if (luz > 0) {
		const rd = roda(BX, CY, RX, 34, RY);
		l.push({
			f: rd,
			k: 0
		}, {
			f: rd,
			k: .75 * luz,
			t: 1
		}, {
			p: rd,
			e: .7
		});
		const col = [
			[BX - BR * .95, BY],
			[68.93, BY],
			[84, CY],
			[76.8, 54.9],
			[BX, 57],
			[BX - RX * .7, 54.9],
			[36, CY]
		];
		l.push({
			f: col,
			k: .2 * luz,
			t: 1,
			v: true
		}, {
			f: [
				[BX - BR * .5, BY],
				[63.76, BY],
				[72, 55.6],
				[BX - RX * .6, 54.9]
			],
			k: .12 * luz,
			t: 2,
			v: true
		});
		for (const m of [-1, 1]) l.push({
			p: [[BX + m * BR * .95, BY], [BX + m * RX, CY]],
			fino: true,
			t: 1
		});
	}
	g.push({
		i: l,
		ferve: 3,
		treme: .1
	});
	const po = [];
	const q = rnd(919);
	for (const [n, t0] of [.7, 1.5].entries()) for (let k = 0; k < 16; k++) {
		const s2 = t - t0 - q() * .25;
		const x = BX + (q() - .5) * BR * 2.1;
		const y = 5.5 + 5 * s2 + 13 * s2 * s2;
		if (s2 > 0 && y < 50) po.push({
			dot: [
				x,
				y,
				.2 + .25 * q()
			],
			t: n ? 1 : 5
		});
	}
	if (luz > 0) for (let k = 0; k < 80; k++) {
		const y = 4 + (q() * 50 + t * (1.2 + 1.6 * q())) % 50;
		const w = mix(BR * .9, RX * .95, (y - BY) / 47.5);
		const x = BX + (q() * 2 - 1) * w + .8 * Math.sin(t * 1.2 + k);
		po.push({
			dot: [
				x,
				y,
				.16 + .2 * q()
			],
			t: k % 3 ? 2 : 3
		});
	}
	const qd = cl((t - SAI) / .3999999999999999);
	if (t > SAI && t < CHAO) for (let k = 0; k < 3; k++) {
		const a0 = k / 3 * TAU$5 + .5;
		const y = mix(4.5, 48, qd * qd) + (k - 1) * 3.4 * qd;
		const x = BX + Math.cos(a0) * (2.5 + 6.5 * qd);
		po.push({
			f: roda(x, CY + (k - 1) * 1.6, 2 + 3 * qd, 12, .6 + .9 * qd),
			k: .5,
			x: true
		});
		const g0 = a0 + (k % 2 ? -1 : 1) * 2.6 * qd;
		const R1 = BR * (.62 + .3 * qd);
		const pd = [
			[0, 0],
			[.5, -.42],
			[.86, -.4],
			[1, -.08],
			[.93, .3],
			[.62, .52],
			[.34, .24]
		].map(([u, v]) => {
			const p = (u - .55) * R1;
			const q0 = v * R1;
			return [x + p * Math.cos(g0) - q0 * Math.sin(g0), y + (p * Math.sin(g0) + q0 * Math.cos(g0)) * .7];
		});
		const gr = pd.map(([p, q0]) => [p, q0 + 1.5]);
		po.push({
			f: gr,
			k: 0
		}, {
			f: gr,
			k: .3,
			t: 5
		}, {
			p: [...gr, gr[0]],
			e: .4
		}, {
			f: pd,
			k: 0
		}, {
			f: pd,
			k: .75,
			t: 0
		}, {
			p: [...pd, pd[0]],
			e: .6
		});
	}
	const pos = t - CHAO;
	if (pos > 0) {
		for (let k = 0; k < 9; k++) {
			const a = k / 9 * TAU$5 + .4;
			const r = (4 + 5 * q()) * (1 - Math.exp(-pos * 9));
			po.push(...cacoBarro(BX + Math.cos(a) * r * 1.5, CY + Math.sin(a) * r * .42, 1 + 1.4 * q(), a, k + 90));
		}
		if (pos < 1.1) for (let k = 0; k < 18; k++) {
			const a = k / 18 * TAU$5;
			const r = 8 + 15 * (1 - Math.exp(-pos * 3));
			po.push({
				f: roda(BX + Math.cos(a) * r, CY - 1.5 * pos + Math.sin(a) * r * .32, 2 + 3 * pos, 9, 1.4 + 2.2 * pos),
				k: .5 * (1 - pos / 1.1),
				t: 1,
				v: true
			});
		}
	}
	g.push({ i: po });
	const cr = [];
	for (const [n, d, t0, x1, y1, h, r] of [[
		0,
		1,
		2.95,
		50,
		52.5,
		19,
		{
			crianca: true,
			saia: .13,
			listras: 1,
			cabelo: "solto"
		}
	], [
		1,
		-1,
		3.2,
		72,
		51,
		19,
		{
			crianca: true,
			saia: .09,
			listras: 2,
			cabelo: "pano"
		}
	]]) {
		const u = cl((t - t0) / .75);
		if (t < t0 - .05) continue;
		const x = mix(d > 0 ? -8 : 128, x1, 1 - (1 - u) ** 1.6);
		if (u < 1) cr.push({
			f: [
				[x - 3, y1],
				[x + 3, y1],
				[x + 3 - 8 * d, y1 + 3],
				[x - 2 - 8 * d, y1 + 3]
			],
			k: .3,
			x: true
		}, ...figura(x, y1, h, {
			...andando(t * 13, d, .9),
			cab: -6 * d
		}, {
			...r,
			rosto: d,
			ri: .8,
			vento: -.5 * d
		}));
		else {
			const a = (t - t0 - .75) * 7.5 * d + n;
			const f = Math.cos(a);
			const face = Math.abs(f) < .5 ? Math.sin(a) > 0 ? 1 : -1 : f > 0 ? 0 : 2;
			const w = .35 + .65 * Math.abs(f);
			cr.push({
				f: roda(x1, y1 + .5, h * .2, 12, h * .05),
				k: 0
			}, ...figura(x1, y1 - .8 * Math.abs(Math.sin(a * 1.5)), h, {
				le: [-9 * w, -6],
				ld: [12 * w, -14 * w],
				be: [-100 * w - 8, -112 * w - 8],
				bd: [100 * w + 8, 112 * w + 8],
				inc: 4 * Math.sin(a),
				cab: -3 * Math.sin(a)
			}, {
				...r,
				rosto: face,
				ri: 1,
				vento: .5 * Math.sin(a)
			}));
		}
	}
	g.push({
		i: cr,
		ferve: 2
	});
	const tr = pos > 0 && pos < .35 ? .8 * Math.exp(-pos * 12) * Math.sin(pos * 60) : 0;
	for (const x of g) x.dy = tr + .25 * bate * Math.sin(t * 60);
	return {
		g,
		dia: .25 + .75 * luz,
		escuro: .7 * (1 - luz),
		luz: .32 * luz * Math.exp(-Math.max(0, t - SAI) * 3.2)
	};
};
const cacoAoPe = (t) => {
	const S = [
		MEIO$1[0] - 18.2,
		ALTO,
		MEIO$1[1] - .866 * 36.4
	];
	const e = suave((t - .75) / 3.6);
	const d = 2.75 * 27 ** e;
	const p = [
		mix(S[0], -2.6, e),
		S[1] + 1.15 + .31 * d * e,
		S[2] - d
	];
	const alvo = [
		mix(S[0], DADO.x - 1, e ** 1.5),
		mix(S[1] + .55, 19.5, e ** 1.3),
		mix(S[2], DADO.z - 12, e)
	];
	const PO = .5;
	return cidadeDia(t + 60, mira(p, alvo, 60), {
		so: true,
		casa: (R) => {
			const o = obraNoFim({
				alt: 1,
				perto: true
			})(R);
			const q = R.L.ponto(S);
			if (!q) return o;
			const k = q.k;
			const cy = q.y + .04 * k - (t < PO ? .16 * k * (1 - (t / PO) ** 2) : 0);
			const alto = 1.5 * k;
			const sobe = suave((t - .7) / .6);
			const G2 = [];
			const F = [];
			for (const [x, z, h, r2, lado] of [
				[
					-1.85,
					.25,
					1.62,
					VELHA,
					1
				],
				[
					1.85,
					.2,
					1.74,
					{
						...MENINO,
						crianca: false,
						saia: .12,
						listras: 2
					},
					-1
				],
				[
					-1.15,
					.95,
					1.68,
					UM_B,
					1
				],
				[
					1.15,
					1,
					1.7,
					POVO$1[0],
					-1
				]
			]) {
				const X = x - lado * .55 * sobe;
				const w = R.L.ponto([
					S[0] + X,
					S[1],
					S[2] + z
				]);
				if (!w) continue;
				const H = h * w.k;
				if (H < 1.6) {
					F.push({ p: [[w.x, w.y], [w.x, w.y - H * .75]] }, { dot: [
						w.x,
						w.y - H * .9,
						.22
					] });
					continue;
				}
				const po = mistura({
					le: [-26 * lado - 8, 14 * lado],
					ld: [30 * lado, -26 * lado],
					be: [40 * lado, 40 * lado],
					bd: [40 * lado, 40 * lado],
					inc: 26 * lado,
					cab: 6 * lado
				}, {
					...EM_PE,
					inc: -3 * lado,
					cab: -9 * lado
				}, sobe);
				const mao = sobe < .12 ? {
					pegaE: [
						q.x - lado * 1.18 * k,
						cy - .42 * k,
						-lado
					],
					pegaD: [
						q.x - lado * 1.02 * k,
						cy - .66 * k,
						-lado
					]
				} : {};
				(z > .5 ? G2 : F).push(...figura(w.x, w.y, H, po, {
					...r2,
					rosto: lado,
					vento: .2 + .25 * Math.sin(t * 2.3 + x),
					...z > .5 ? {} : mao
				}));
			}
			const sm = k > 3 ? [{
				f: [
					[q.x - 1.2 * k, q.y - .12 * k],
					[q.x + 1.2 * k, q.y - .12 * k],
					[q.x + 1.6 * k, q.y + .22 * k],
					[q.x - .8 * k, q.y + .24 * k]
				],
				k: 0
			}, ...Array.from({ length: 9 }, (_, n) => ({
				p: [[q.x + (-1 + n * .24) * k, q.y - .06 * k], [q.x + (-.7 + n * .25) * k, q.y + .22 * k]],
				fino: true,
				t: 5
			}))] : [];
			const lm = Math.max(alto, 3.4);
			const po2 = [];
			const s = t - PO;
			if (s > 0 && s < .8) for (let n = 0; n < 12; n++) po2.push({
				f: roda(q.x + (-1.2 + n / 11 * 2.4) * k * (1 + .2 * s), q.y - .06 * k * s * (n % 3), (.05 + .12 * s) * k, 8, (.04 + .08 * s) * k),
				k: .5 * (1 - s / .8),
				t: 1,
				v: true
			});
			return [
				...o,
				...G2,
				...sm,
				...k > 4 ? graos(q.x + .5 * k, q.y + .1 * k, .8 * k, .12 * k, 4) : [],
				...gargalo(q.x, cy, lm, 0, .42),
				...F,
				...po2
			];
		},
		ceu: ceuDia(t + 8, {
			sol: [
				16,
				4,
				3.6
			],
			passaros: [[
				10,
				10,
				6,
				1.3,
				5
			]]
		})
	}).cena;
};
const aSombra$1 = (t) => {
	const COBRE = 4.6;
	const u = suave((t - 1.7) / 2.7);
	const p = [
		mix(1.2, 5.2, u),
		mix(16, 2.9, u),
		mix(-13, 4.6, u)
	];
	const cam = {
		p,
		yaw: mix(4.5, 9, u),
		pitch: mix(-13.5, -17, u),
		f: 60
	};
	const zf = t < COBRE ? mix(106, 8.5, cl((t - .3) / 4.3) ** .52) + 8 * (t < .3 ? 1 : 0) : mix(8.5, -14, cl((t - COBRE) / .9));
	const fim = de(t, COBRE, 5.3);
	const enche = suave((46 - zf) / 26);
	const cx = mix(6.5, 19, cl((zf - 8.5) / 103));
	const w0 = mix(17, 60, enche);
	const c = cidade3d(t + 90, cam, -99, {
		dia: true,
		so: true,
		sinoQuieto: true,
		semMesa: true,
		naSombra: [
			zf,
			cx - w0,
			cx + w0,
			6.5 * (1 - suave((62 - zf) / 22))
		],
		casa: (R) => {
			const s = R.L.ponto([
				DADO.x + 7,
				mix(72, 16, suave(t / 3.4)),
				230
			]);
			const o = [];
			if (s) {
				for (let k = 0; k < 26; k++) {
					const a = Math.PI + k / 25 * Math.PI;
					const l0 = 9 + k % 2 * 2;
					const l1 = l0 + 14 + 9 * hash(k, 3) + 2 * Math.sin(t * 2 + k);
					o.push({
						p: [[s.x + Math.cos(a) * l0, s.y + Math.sin(a) * l0], [s.x + Math.cos(a) * l1, s.y + Math.sin(a) * l1]],
						fino: k % 3 > 0,
						e: .4,
						t: k % 2 ? 5 : 1
					});
				}
				o.push(...sol(s.x, s.y, 5.4, t));
			}
			const c = cova(R);
			return [
				...o,
				...longe$1(c.fundo, 4),
				...casaNova(R, {
					alt: 1,
					tras: 1
				}),
				...longe$1(c.frente, 5)
			];
		},
		mais: (R) => {
			const som = zf < 8.9;
			const m = [
				...R.caixa(5.4, 0, 8.1, 5.7, .8, 8.9),
				...R.caixa(7.3, 0, 8.1, 7.6, .8, 8.9),
				...R.caixa(5.2, .8, 7.7, 7.8, .98, 9.3)
			];
			for (const [a, b] of [
				[[5.3, 7.8], [7.7, 7.8]],
				[[5.3, 9.2], [7.7, 9.2]],
				[[5.3, 7.8], [5.3, 9.2]],
				[[7.7, 7.8], [7.7, 9.2]]
			]) {
				const n = a[1] === b[1] ? 24 : 14;
				m.push(...R.r(Array.from({ length: n + 1 }, (_, k) => {
					const w = k % 2 ? .13 : 0;
					const h = a[1] === b[1];
					return [
						mix(a[0], b[0], k / n) + (h ? 0 : a[0] < 6 ? w : -w),
						.985,
						mix(a[1], b[1], k / n) + (h ? a[1] < 8 ? w : -w : 0)
					];
				}), { fino: true }));
			}
			R.bota(R.dist(6.5, .8, 8.5), som ? longe$1(m, 5).map((x) => "f" in x ? {
				...x,
				k: x.k * .35
			} : x) : m, true);
			const w = R.L.ponto([
				6.5,
				1.2,
				8.5
			]);
			if (w) {
				const s = .21 * w.k;
				const d = dado(w.x, w.y, s, giro$1(-cam.pitch, -30));
				const br = [];
				if (t > 3 && t < COBRE) for (let k = 0; k < 10; k++) {
					const a = k / 10 * TAU$5 + .2;
					const l = s * (2.1 + .25 * Math.sin(t * 5 + k));
					br.push({
						p: [[w.x + Math.cos(a) * l, w.y + Math.sin(a) * l * .8], [w.x + Math.cos(a) * l * 1.35, w.y + Math.sin(a) * l * 1.08]],
						t: 2,
						fino: k % 2 > 0
					});
				}
				R.bota(R.dist(6.5, 1.2, 8.5) - 1.5, t > 4.6499999999999995 ? longe$1(d, 5).map((x) => "f" in x ? {
					...x,
					k: x.k * .55
				} : x) : [...d.map((x) => "f" in x && x.k > 0 ? {
					...x,
					k: Math.min(1, x.k * 1.35),
					t: 1
				} : x), ...br], true);
			}
			for (const [k, x0, h, r2] of [
				[
					0,
					-2.2,
					1.5,
					{
						crianca: true,
						saia: .1,
						listras: 1,
						cabelo: "solto"
					}
				],
				[
					1,
					-4.6,
					1.3,
					{
						crianca: true,
						saia: .08,
						listras: 2,
						cabelo: "curto"
					}
				],
				[
					2,
					2.9,
					1.45,
					{
						crianca: true,
						saia: .12,
						listras: 1,
						cabelo: "pano"
					}
				],
				[
					3,
					-.6,
					1.2,
					{
						crianca: true,
						saia: .09,
						listras: 1,
						cabelo: "solto"
					}
				]
			]) {
				const z = zf - 4 - k * 2.1 - 1.2 * Math.sin(t * 2 + k * 2);
				if (z > 72 || z < p[2] + 2) continue;
				const x = x0 + .9 * Math.sin(t * 2.7 + k * 1.7);
				const an = andando(t * 13 + k * 2, x0 > 0 ? -1 : 1, .9);
				gente3d(R, x, 0, z, h, {
					...an,
					be: k === 1 ? [-150, -168] : an.be,
					bd: k === 0 || k === 2 ? [150, 172] : an.bd
				}, {
					...r2,
					rosto: 0,
					ri: 1
				}, .5 * Math.sin(t * 5 + k));
			}
		}
	}).cena;
	c.g[0].i = [...nuvens(t + 62), ...passaros(t, 30, 2, 5, 1.2, 3)];
	c.dia = 1 - .12 * de(t, .6, 4.6) - .5 * fim;
	c.escuro = .25 * fim;
	return c;
};
const cidadeComCasa = () => cidadeDia(100, {
	p: [
		-1.2,
		11.5,
		-7.5
	],
	yaw: 2,
	pitch: -6.5,
	f: 60
}, {
	casa: obraNoFim({ alt: 1 }),
	so: true,
	ceu: ceuDia(20, { sol: [
		24,
		3,
		4
	] })
}).cena;
const VE = 1.35;
const OLHO = 2.6;
const CASOU = 4.3;
const BAIXA = 5.8;
const M9 = giro$1(17, -48);
const inversa = (m) => [
	[
		m[0][0],
		m[1][0],
		m[2][0]
	],
	[
		m[0][1],
		m[1][1],
		m[2][1]
	],
	[
		m[0][2],
		m[1][2],
		m[2][2]
	]
];
const MAO9 = junta$1(junta$1(M9, inversa(gy(90))), junta$1(junta$1(gx(-24), gy(40)), junta$1(inversa(DE_LADO$1.d), DE_LADO$1.m)));
const ipsilon9 = (x, y, s) => {
	const at = (v) => {
		const q = vez(M9, v);
		const f = 1 / (1 - q[2] * .09);
		return [x + q[0] * s * f, y - q[1] * s * f];
	};
	return [
		[
			-1,
			1,
			1
		],
		[
			1,
			-1,
			1
		],
		[
			1,
			1,
			-1
		]
	].map((v) => [at([
		1,
		1,
		1
	]), at(v)]);
};
const quina9 = (x, y, s) => volta([-1, 1].flatMap((a) => [-1, 1].flatMap((b) => [-1, 1].map((c) => {
	const q = vez(M9, [
		a,
		b,
		c
	]);
	const f = 1 / (1 - q[2] * .09);
	return [x + q[0] * s * f, y - q[1] * s * f];
}))));
const estendido = (t) => {
	const c = cidadeDia(t + 26, {
		p: [
			6.5,
			2.1,
			5.2
		],
		yaw: 3,
		pitch: 3,
		f: 58
	}, {
		so: true,
		semMesa: true
	}).cena;
	const Y = 35;
	const vai = suave((t + .12) / .62);
	const fecha = de(t, .55, .72);
	const sobe = suave((t - .75) / .6);
	const g2 = [];
	for (const [n, [x, h, l]] of [
		[
			24,
			47,
			1
		],
		[
			84,
			46,
			-1
		],
		[
			101,
			48,
			-1
		],
		[
			116,
			45,
			-1
		]
	].entries()) {
		const ap = n === 0 || n === 2;
		g2.push(...figura(x, 62, h, {
			...EM_PE,
			...l > 0 ? { bd: [ap ? 62 : 20, ap ? 100 + 5 * Math.sin(t * 5) : 30] } : { be: [ap ? -62 : -20, ap ? -100 - 5 * Math.sin(t * 5 + 1) : -30] },
			inc: l * 4
		}, {
			...POVO$1[n % 4],
			rosto: l,
			vento: sopro$2(t, x),
			...ap ? l > 0 ? { dedoD: 1 } : { dedoE: 1 } : {}
		}));
	}
	const mesa = [];
	const top = [
		[-8, Y],
		[128, Y],
		[150, 48],
		[-30, 48]
	];
	mesa.push({
		f: top,
		k: 0
	}, {
		f: top,
		k: .34,
		t: 5
	}, {
		p: [top[0], top[1]],
		e: .8
	}, {
		f: [
			[-8, 48],
			[128, 48],
			[128, 64],
			[-8, 64]
		],
		k: 0
	}, {
		f: [
			[-8, 48],
			[128, 48],
			[128, 64],
			[-8, 64]
		],
		k: .14,
		t: 5
	}, {
		p: [[-8, 48], [128, 48]],
		e: .8
	}, {
		p: Array.from({ length: 58 }, (_, n) => [-8 + n * 2.4, Y + (n % 2 ? 16.4 : 14.4)]),
		t: 1
	});
	const S = 5.4;
	const E = gz(-14 * sobe);
	const M = junta$1(E, DE_LADO$1.m);
	const dx = mix(76, 82, sobe);
	const dy = mix(40, 15, sobe);
	const [mx, my] = poeEm(mix(93, dx, vai), mix(58, dy, vai), S, M, DE_LADO$1.p);
	const pos = {
		x: dx,
		y: dy,
		m: junta$1(E, DE_LADO$1.d)
	};
	const ab = 1 - fecha;
	const mm = maoViva(mx, my, S, {
		m: M,
		dedos: DE_LADO$1.dedos.map(([p, q, r, s]) => [
			p - 24 * ab,
			q - 22 * ab,
			r - 12 * ab,
			s * (1 + ab)
		]),
		pol: DE_LADO$1.pol.map(([x, y, z], n) => [
			x + .1 * ab * (n + 1),
			y - .02 * ab,
			z + .09 * ab * (n + 1)
		]),
		manga: 0
	});
	mm.push(...dado(pos.x, pos.y - .3, 2.1, pos.m, { e: .4 }));
	const pul = ondeFica(mx, my, S, M, [
		0,
		-1.12,
		0
	]);
	const co = [mix(84, mix(87, 84, sobe), vai), mix(66, mix(56, 45, sobe), vai)];
	const pele = [tubo([
		[
			co[0],
			co[1],
			2.7
		],
		[
			mix(co[0], pul[0], .45),
			mix(co[1], pul[1], .45),
			2.3
		],
		[
			pul[0],
			pul[1],
			.215 * S
		]
	])];
	const pano = [tubo([
		[
			62,
			50,
			6.2
		],
		[
			mix(65, co[0], .55),
			mix(52, co[1], .55),
			4.8
		],
		[
			co[0],
			co[1],
			4
		]
	]), tubo([[
		co[0],
		co[1],
		4
	], [
		mix(co[0], pul[0], .2),
		mix(co[1], pul[1], .2),
		3.8
	]])];
	c.g.push({
		i: longe$1(g2, 5),
		ferve: 3
	}, {
		i: mesa,
		ferve: 0
	}, {
		i: [...graos(12, 44, 15, 2.6, 3), ...gargalo(9, 42.6, 36, 5, .27)],
		ferve: 4
	}, {
		i: costas(50, 26, 8.6, {
			cab: 9 * vai - 4 * sobe,
			cabelo: "curto",
			bordado: 1,
			vento: .15 + .08 * Math.sin(t * 1.8),
			t,
			crianca: true,
			faixa: true,
			pano,
			pele
		}),
		ferve: 2
	}, {
		i: mm,
		ferve: 3,
		treme: .05
	});
	return c;
};
const MAOF = junta$1(junta$1(giro$1(22, -48), inversa(junta$1(gx(90), gy(270)))), junta$1(junta$1(gx(2), junta$1(gy(12), gz(-42))), junta$1(inversa(DE_LADO$1.d), DE_LADO$1.m)));
const umOlho = (t) => {
	const c = cidadeDia(t + 26, {
		p: [
			-1.5,
			2.2,
			9
		],
		yaw: -9,
		pitch: 5,
		f: 62
	}, {
		semMesa: true,
		semVaral: true,
		casa: () => [],
		ceu: [...nuvens(t + 20)]
	}).cena;
	for (const g of c.g) g.i = longe$1(g.i, 5);
	const s = t - VE;
	const ergue = suave(s / .45);
	const fe = s > .6;
	const S = 5.6;
	const E = gz(-12 * (1 - ergue));
	const M = junta$1(E, MAOF);
	const dx = mix(40, 33, ergue);
	const dy = mix(38, 15.5, ergue) + .25 * Math.sin(t * 5);
	const [mx, my] = poeEm(dx, dy, S, M, DE_LADO$1.p);
	const pu = ondeFica(mx, my, S, M, [
		0,
		-1.25,
		0
	]);
	const f = figura(74, 106, 98, {
		...EM_PE,
		bd: [14, 6],
		inc: -1.5,
		cab: -7 * de(s, .45, .7)
	}, {
		...MENINO,
		rosto: 0,
		serio: true,
		vento: sopro$2(t, 54),
		semMaoE: true,
		pegaE: [
			pu[0] - 2.6,
			pu[1] - 1.6,
			1
		],
		...fe ? { pisca1: 1 } : {}
	});
	const m = maoViva(mx, my, S, {
		m: M,
		dedos: DE_LADO$1.dedos,
		pol: DE_LADO$1.pol,
		manga: 0
	});
	const D = dado(dx, dy - .3, 2.5, junta$1(E, giro$1(22, -48)), { e: .42 });
	c.g.push({
		i: f,
		ferve: 2
	}, {
		i: [...m, ...D],
		ferve: 3
	});
	return c;
};
const CAB9 = 15;
const MAO_S = 8.8;
const D9 = 6;
const MX = 80;
const MY = 21.4;
const morroLonge = () => {
	const at = (a, b) => [MX + a * 7.9, 27.299999999999997 - b * 11.9];
	const P9 = [
		[-1, -.1],
		[-.99, .1],
		[-.92, .32],
		[-.79, .55],
		[-.6, .76],
		[-.37, .92],
		[-.1, .995],
		[.12, .97],
		[.3, .94],
		[.52, .78],
		[.74, .57],
		[.9, .3],
		[.98, .1],
		[1, -.1]
	];
	const per = P9.map(([a, b]) => at(a, b));
	const o = [
		{
			f: per,
			k: 0
		},
		{
			f: per,
			k: .3,
			t: 5
		},
		{
			f: [
				...P9.slice(0, 7),
				[-.2, .6],
				[-.4, .3],
				[-.45, 0]
			].map(([a, b]) => at(a, b)),
			k: .34,
			t: 0
		}
	];
	for (const u of [
		-.7,
		-.36,
		-.04,
		.3,
		.62
	]) o.push({
		p: [
			0,
			1,
			2,
			3,
			4
		].map((k) => {
			const b = .9 - k * .19 - .1 * Math.abs(u);
			return at(u * (.62 + .11 * k) + .03 * Math.sin(k * 2 + u * 9), b);
		}),
		c: true,
		fino: true,
		t: 5
	});
	o.push({
		p: per,
		c: true,
		e: .5
	});
	return o;
};
const oQueEleVe = (t) => {
	const T = t < CASOU ? t : t < BAIXA ? CASOU : t - 1.5;
	const c = cidadeDia(T + 26, {
		p: [
			-1.6,
			3.1,
			4
		],
		yaw: -11.5,
		pitch: 1.6,
		f: 74
	}, {
		so: true,
		semMesa: true,
		semVaral: true,
		casa: morroLonge,
		ceu: ceuDia(T + 66, { sol: [
			62,
			1.5,
			3.2
		] })
	}).cena;
	const vem = suave((t - OLHO - .05) / .75);
	const aj = suave((t - 3.55) / .75);
	const alto = vem * (1 - suave((t - BAIXA) / .7));
	const sx = mix(86, MX + (1 - aj) * (4.5 + 1.2 * Math.sin(t * 7)), alto);
	const sy = mix(74, MY + (1 - aj) * (4 + .8 * Math.sin(t * 9)), alto) + (t > CASOU && t < BAIXA ? .06 * Math.sin(t * 23) : 0);
	const E = gz((1 - aj) * 6 * Math.sin(t * 5 + 1) + 10 * (1 - alto));
	const M = junta$1(E, MAO9);
	const [mx, my] = poeEm(sx, sy + 1.9, MAO_S, M, DE_LADO$1.p);
	const m = maoViva(mx, my, MAO_S, {
		m: M,
		dedos: DE_LADO$1.dedos,
		pol: DE_LADO$1.pol,
		manga: 0
	});
	{
		const Q = (a, b, c) => {
			const v = vez(E, [
				a,
				-b,
				0
			]);
			return [
				sx + v[0] * D9,
				sy - v[1] * D9,
				c * D9
			];
		};
		const pl = [
			Q(.42, 1.5, .26),
			Q(-.3, 1.42, .23),
			Q(-1, 1.12, .2),
			Q(-1.24, .62, .17),
			Q(-1.2, .3, .13)
		];
		m.push({
			f: tubo(pl)(.45),
			k: 0
		}, {
			f: tubo(pl)(0),
			k: .86
		}, {
			f: roda(pl[0][0], pl[0][1], D9 * .36, 12),
			k: .86
		});
	}
	m.push(...dado(sx, sy, D9, junta$1(E, M9), { e: .5 }));
	const pul = ondeFica(mx, my, MAO_S, M, [
		0,
		-1.12,
		0
	]);
	const X = 33;
	const Y = 17.5 + .25 * Math.sin(T * 1.7);
	const om = [54.75, Y + 2.35 * CAB9];
	const co = [mix(74, 78, alto), mix(70, 56, alto)];
	const pano = [tubo([
		[
			om[0] - 3,
			om[1] + 2,
			7.6
		],
		[
			mix(om[0], co[0], .5),
			mix(om[1], co[1], .5) + .6,
			6.6
		],
		[
			co[0],
			co[1],
			5.4
		]
	]), tubo([[
		co[0],
		co[1],
		5.4
	], [
		mix(co[0], pul[0], .16),
		mix(co[1], pul[1], .16),
		5
	]])];
	const pele = [tubo([
		[
			co[0],
			co[1],
			3.9
		],
		[
			mix(co[0], pul[0], .45),
			mix(co[1], pul[1], .45),
			3.1
		],
		[
			pul[0],
			pul[1],
			.215 * MAO_S
		]
	])];
	const nuca = costas(X, Y, CAB9, {
		cab: 7 * alto,
		cabelo: "curto",
		bordado: 1,
		vento: .14 + .07 * Math.sin(T * 1.8),
		t: T,
		crianca: true,
		faixa: true,
		pano,
		pele
	});
	const v9 = quina9(MX, MY, D9 * 1.04);
	const eT = mix(.34, .5, de(t, BAIXA, 6.3));
	const traco = t > CASOU ? [...pontilhado([...v9, v9[0]], 1, 1.25, eT, 3), ...ipsilon9(MX, MY, D9 * 1.04).flatMap((l) => pontilhado(l, 1, 1.25, eT * .9, 3))] : [];
	const la = [];
	for (const [n, [x, l, r2, t0]] of [[
		61,
		1,
		UM_A,
		4.45
	], [
		107,
		-1,
		UM_B,
		4.75
	]].entries()) {
		const ba = suave((t - t0) / .9);
		const vira = t > 6.1499999999999995 + n * .3;
		const g = mix(64, 12, ba) + (1 - ba) * 3 * Math.sin(T * 6 + n);
		la.push(...figura(x, 50, 27, {
			...EM_PE,
			...l > 0 ? { bd: [g, mix(101, 8, ba)] } : { be: [-g, -mix(101, 8, ba)] },
			inc: l * 4 * (1 - ba),
			cab: vira ? l * 5 : -l * 2
		}, {
			...r2,
			rosto: vira ? 2 : l,
			vento: sopro$2(T, x),
			...ba < .4 ? l > 0 ? { dedoD: 1 } : { dedoE: 1 } : {}
		}));
	}
	c.g.push({
		i: traco,
		ferve: 3
	}, {
		i: la,
		ferve: t > CASOU && t < BAIXA ? 0 : 3
	}, {
		i: nuca,
		ferve: 2
	}, {
		i: m,
		ferve: 3
	});
	const z = 1 + .85 * suave((t - BAIXA - .45) / 1.35);
	if (z > 1.001) for (const g of c.g) g.esc = [
		z,
		98,
		15
	];
	return c;
};
const tamanhoDoMorro = (t) => t < VE ? estendido(t) : t < OLHO ? umOlho(t) : oQueEleVe(t);
// src/ui/conto/noitecanal.ts
const TAU$4 = Math.PI * 2;
const CW = 1.7;
const NIVEL = -.36;
const CZ = 24;
const LASCA = [
	[0, 0],
	[.05, .14],
	[-.04, .24],
	[.06, .38],
	[-.02, .5],
	[.05, .63],
	[-.05, .75],
	[.04, .88],
	[0, 1]
];
const tabua = (at, e, o = {}) => {
	const g = o.jE || o.jD ? 1.5 : 1;
	const esq = o.jE ? LASCA.map(([a, b]) => [a * g, b]) : [[0, 0], [0, 1]];
	const dir = (o.jD ? LASCA.map(([a, b]) => [1 + a * g, b]) : [[1, 0], [1, 1]]).reverse();
	const f = [...esq, ...dir].map(([a, b]) => at(a, b));
	const n = o.n ?? 4;
	const i = [{
		f,
		k: 0
	}, {
		f,
		k: o.k ?? .62,
		t: 1
	}];
	for (let k = 1; k < n; k++) i.push({
		p: [at(.02, k / n), at(.98, k / n)],
		apaga: true,
		e: e * .8,
		fino: e < .4
	});
	for (let k = 0; k < n; k++) for (const [a, b] of [
		[.08, .3],
		[.42, .66],
		[.74, .93]
	]) i.push({
		p: [at(a + .05 * (k % 2), (k + .5) / n), at(b, (k + .45) / n)],
		apaga: true,
		fino: true
	});
	for (const u of [o.jE ? .3 : .12, o.jD ? .7 : .88]) i.push({
		p: [at(u, .04), at(u, .96)],
		apaga: true,
		e: e * 2.4
	}, {
		p: [at(u, .05), at(u, .95)],
		e: e * 1.2
	});
	i.push({
		p: [...f, f[0]],
		e
	});
	return i;
};
const reta = (R, x0, x1, y0, y1, z) => (u, v) => {
	const q = R.L.ponto([
		mix(x0, x1, u),
		mix(y0, y1, v),
		z
	]);
	return q ? [q.x, q.y] : [60, 25];
};
const naMao = (x, y, w, h, ang) => (u, v) => {
	const a = (u - .5) * w;
	const b = (.5 - v) * h;
	const c = Math.cos(ang * Math.PI / 180);
	const s = Math.sin(ang * Math.PI / 180);
	return [x + a * c - b * s, y + a * s + b * c];
};
const oCanal = (t, c, o) => {
	const R = new Risco(c);
	R.dia = true;
	const fundo = [];
	const mo = [];
	for (let k = 0; k <= 24; k++) mo.push([
		-190 + k * 16,
		9 + 9 * Math.sin(k * .9) + 5 * Math.sin(k * 2.1),
		260
	]);
	fundo.push(...R.r(mo, {
		t: 4,
		c: true
	}));
	if (o.casa !== false) fundo.push(...longe$1(obraNoFim({ alt: 1 })(R), 5));
	const ch = [];
	const z0 = c.p[2] - 1;
	const z1 = 96;
	for (const l of [-1, 1]) {
		const q = [
			[
				l * CW,
				0,
				z0
			],
			[
				l * CW,
				0,
				z1
			],
			[
				l * 40,
				0,
				z1
			],
			[
				l * 40,
				0,
				z0
			]
		];
		ch.push(...R.f(q, 0), ...R.f(q, .26, 5));
		for (const x of [3.4, 5.2]) ch.push(...R.r([[
			l * x,
			0,
			z0
		], [
			l * x,
			0,
			z1
		]], {
			fino: true,
			t: 4
		}));
		for (let z = Math.ceil(z0 / 2.4) * 2.4; z < 60; z += 2.4) ch.push(...R.r([[
			l * CW,
			0,
			z
		], [
			l * 7,
			0,
			z
		]], {
			fino: true,
			t: 4
		}));
	}
	const y = o.agua ?? -1.5;
	for (const l of [-1, 1]) {
		const q = [
			[
				l * CW,
				0,
				z0
			],
			[
				l * CW,
				0,
				z1
			],
			[
				l * CW,
				y,
				z1
			],
			[
				l * CW,
				y,
				z0
			]
		];
		ch.push(...R.f(q, 0), ...R.f(q, l > 0 ? .42 : .1, l > 0 ? 0 : 5));
		const n = o.agua === void 0 ? 4 : 1;
		for (let k = 1; k <= n; k++) ch.push(...R.r([[
			l * CW,
			-1.5 * k / 4 - .02,
			z0
		], [
			l * CW,
			-1.5 * k / 4 - .02,
			z1
		]], {
			fino: true,
			t: 5,
			...l > 0 ? { apaga: true } : {}
		}));
		for (let z = Math.ceil(z0); z < 40; z += 1.1) for (let k = 0; k < n; k++) {
			const w = z + k % 2 * .55;
			ch.push(...R.r([[
				l * CW,
				-1.5 * k / 4,
				w
			], [
				l * CW,
				-1.5 * (k + 1) / 4,
				w
			]], {
				fino: true,
				t: 5,
				...l > 0 ? { apaga: true } : {}
			}));
		}
	}
	const fu = [
		[
			-1.7,
			y,
			z0
		],
		[
			-1.7,
			y,
			z1
		],
		[
			CW,
			y,
			z1
		],
		[
			CW,
			y,
			z0
		]
	];
	ch.push(...R.f(fu, 0), ...R.f(fu, o.agua === void 0 ? .22 : .05, o.agua === void 0 ? 0 : 4));
	if (o.agua !== void 0) {
		const q = rnd(311);
		const v = o.corre ?? 3;
		for (let k = 0; k < 130; k++) {
			const x = (q() * 2 - 1) * 1.58;
			const l = .35 + .9 * q();
			const z1b = k < 75 ? 9 : 34;
			const z = z0 + 1.2 + (q() * z1b + t * v * (.7 + .6 * q())) % z1b;
			ch.push(...R.r([
				0,
				.33,
				.66,
				1
			].map((u) => [
				x + .07 * Math.sin(z * 1.1 + u * 4 + k),
				y + .01,
				z + u * l
			]), {
				fino: k % 3 > 0,
				e: .45,
				c: true,
				t: k % 2 ? 2 : 1
			}));
		}
		for (const l of [-1, 1]) ch.push(...R.r(Array.from({ length: 30 }, (_, k) => [
			l * (1.66 - .05 * Math.sin(k * 1.7 + t * 5)),
			y + .01,
			z0 + k * 1.1
		]), {
			c: true,
			t: 1
		}));
	} else {
		const nz = 26;
		const nx = 5;
		const p = (a, b) => [
			-1.7 + (a + (a > 0 && a < nx ? .62 * (hash(a * 7 + 1, b * 3) - .5) : 0)) / nx * 2 * CW,
			y + .01,
			Math.floor(z0) + b * 1.05 + .75 * (hash(a * 5, b * 11 + 2) - .5)
		];
		for (let b = 0; b < nz; b++) for (let a = 0; a <= nx; a++) {
			if (a < nx) ch.push(...R.r([p(a, b), p(a + 1, b)], {
				apaga: true,
				e: .8
			}), ...R.r([p(a, b), p(a + 1, b)], {
				fino: true,
				t: 5
			}));
			if (a > 0 && a < nx) ch.push(...R.r([p(a, b), p(a, b + 1)], {
				apaga: true,
				e: .8
			}), ...R.r([p(a, b), p(a, b + 1)], {
				fino: true,
				t: 5
			}));
		}
	}
	for (const l of [-1, 1]) ch.push(...R.r([[
		l * CW,
		0,
		z0
	], [
		l * CW,
		0,
		z1
	]], { e: .7 }), ...R.r([[
		l * 2.02,
		0,
		z0
	], [
		l * 2.02,
		0,
		z1
	]], { fino: true }));
	const q = rnd(4040);
	for (const l of [-1, 1]) for (let z = -2; z < 74; z += 6) {
		const h = 3.4 + q() * 3.6;
		const lw = 4.6;
		const x = l > 0 ? 7 + q() * .6 : -11.6 - q() * .6;
		const sd = Math.round(z * 7 + l * 31);
		if (z + 5.4 < c.p[2] + .3) continue;
		const d = R.dist(x + lw / 2, h / 2, z + 2.7);
		const an = h > 5 ? 2 : 1;
		R.bota(d, R.caixa(x, 0, z, x + lw, h, z + 5.4, { na: (f, at, w) => Array.from({ length: an }, (_, n) => fachada(R, sd + n, n * h / an, h / an, d, n === 0)(f, at, w)).flat() }));
		if (z > 24) R.bota(d + 8, R.caixa(x + l * 5, 0, z, x + l * 5 + lw, h + 3, z + 5.4, { na: fachada(R, sd + 9, h, 3, d + 8, false) }));
	}
	o.mais?.(R);
	R.o.sort((m, n) => n.d - m.d);
	return {
		R,
		g: [
			{
				i: o.ceu ?? [
					...sol(26, 4, 4, t),
					...nuvens(t + 62),
					...passaros(t, 70, 3, 6, 1.3, 2.6)
				],
				ferve: 3,
				t: 0
			},
			{
				i: fundo,
				ferve: 0
			},
			{
				i: ch,
				ferve: 0,
				treme: 0
			},
			{
				i: R.o.flatMap((x) => x.i),
				ferve: 2,
				treme: .07
			}
		]
	};
};
const pilares = (R, o = {}) => {
	const p = [];
	p.push(...R.caixa(-1.8, 0, 24.35, 1.8, .16, 25.05, {
		fr: .4,
		to: .5
	}));
	R.bota(R.dist(0, .5, CZ) + .8, p, true);
	const i = [];
	for (const l of [-1, 1]) {
		const a = l * CW - .34;
		i.push(...R.caixa(a, -1.5, 23.68, a + .68, 2, 24.32, { fr: .5 }), ...R.caixa(a - .12, 2, 23.58, a + .8, 2.22, 24.42, { fr: .6 }));
		i.push(...R.r(Array.from({ length: 9 }, (_, k) => [
			a + .04 + k * .075,
			k % 2 ? 1.78 : 1.58,
			23.67
		]), {
			apaga: true,
			e: .6
		}), ...R.r([[
			a,
			1.45,
			23.67
		], [
			a + .68,
			1.45,
			23.67
		]], {
			apaga: true,
			fino: true
		}));
		for (const y of [
			.9,
			.3,
			-.35,
			-.95
		]) i.push(...R.r([[
			a,
			y,
			23.67
		], [
			a + .68,
			y,
			23.67
		]], {
			apaga: true,
			fino: true
		}));
	}
	if (o.toco) i.push(...tabua(reta(R, .72, 1.38, -1.5, .35, 23.8), .5, { jE: true }));
	R.bota(R.dist(0, .5, CZ), i, true);
};
const comporta = (R, s) => R.bota(R.dist(0, .5, CZ) - .1, tabua(reta(R, -1.4, 1.4, -1.5 + s, -.02 + s, 23.9), .6, { n: 4 }), true);
const respingo = (x, y, k, t, n, f) => {
	if (f < .1) return [];
	const u = (t * (1.7 + .8 * hash(n, 11)) + hash(n, 12)) % 1;
	const vx = (hash(n, 13) - .5) * 1.1;
	const at = (v) => [x + vx * v * k, y - (.3 + .35 * hash(n, 14)) * 4 * v * (1 - v) * k * f];
	const o = [{
		p: [
			at(Math.max(0, u - .2)),
			at(Math.max(.02, u - .08)),
			at(u)
		],
		c: true,
		e: n % 3 ? .3 : .45,
		t: 3
	}];
	if (n % 2) o.push({
		dot: [...at(Math.min(1, u + .1)), .26],
		t: 3
	});
	const w = (.16 + .2 * hash(n, 15)) * k;
	o.push({
		p: [
			-1,
			-.5,
			0,
			.5,
			1
		].map((a, i) => [x + a * w, y + .05 * k * Math.sin(t * 11 + i * 2.1 + n * 1.7)]),
		c: true,
		e: .45,
		t: 3
	});
	return o;
};
const pato = (x, y, k, t, d, seco) => {
	const s = .2 * k;
	const b = seco ? 0 : .05 * k * Math.sin(t * 3 + x);
	const f = [
		[-1.5, -.5],
		[-1.1, -.1],
		[.3, -.05],
		[.9, -.35],
		[.8, -.9],
		[.1, -1.05],
		[-.9, -.95]
	].map(([a, c]) => [x + a * s * d, y + b + c * s - (seco ? .4 * s : 0)]);
	const h = [x + 1.05 * s * d, y + b - 1.55 * s - (seco ? .4 * s : 0)];
	return [
		...seco ? [{
			p: [[x, y - .5 * s], [x + .1 * s, y]],
			fino: true
		}] : [],
		{
			f,
			k: 0
		},
		{
			f,
			k: .85,
			t: 1
		},
		{
			p: [...f, f[0]],
			c: true
		},
		{
			p: [[x + .7 * s * d, y + b - .8 * s], h],
			e: s * .4
		},
		{
			f: roda(h[0], h[1], s * .42, 9),
			k: .95
		},
		{
			p: [h, [h[0] + .8 * s * d, h[1] + .12 * s]],
			e: s * .22
		}
	];
};
const peixe = (x, y, k, ang, bate) => {
	const s = .2 * k;
	const c = Math.cos(ang);
	const n = Math.sin(ang);
	const at = ([a, b]) => {
		const q = b + bate * .35 * a * a * Math.sign(a);
		return [x + (a * c - q * n) * s, y + (a * n + q * c) * s];
	};
	const f = [
		[1.4, 0],
		[.7, -.45],
		[-.5, -.4],
		[-1.1, -.08],
		[-1.8, -.55],
		[-1.6, 0],
		[-1.8, .5],
		[-1.1, .08],
		[-.5, .4],
		[.7, .45]
	].map(at);
	return [
		{
			f: f.map(([a, b]) => [x + (a - x) * 1.18, y + (b - y) * 1.3]),
			k: 0
		},
		{
			f,
			k: .88,
			t: 1
		},
		{ p: [...f, f[0]] },
		{
			p: [
				[.65, -.35],
				[.45, 0],
				[.65, .35]
			].map(at),
			c: true,
			apaga: true,
			fino: true
		},
		{
			f: roda(...at([.95, -.12]), s * .1, 6),
			k: 0
		},
		...[0, -.45].map((u) => ({
			p: [
				[u, -.25],
				[u - .15, 0],
				[u, .25]
			].map(at),
			c: true,
			apaga: true,
			fino: true
		}))
	];
};
const horta = (x, y, k, t, m, n) => {
	const o = [];
	const h = (m ? .42 : .55) * k;
	const v = m ? 0 : .05 * k * Math.sin(t * 2.4 + n);
	for (const l of [
		-1,
		0,
		1
	]) {
		const p = m ? [
			[x + l * .05 * k, y],
			[x + l * .1 * k, y - h * .62],
			[x + (l * .22 + .06) * k, y - h * .6],
			[x + (l * .3 + .08) * k, y - h * .22]
		] : [
			[x + l * .05 * k, y],
			[x + l * .12 * k, y - h * .6],
			[x + l * .24 * k + v, y - h * (1.05 - .2 * Math.abs(l))]
		];
		o.push({
			p,
			c: true,
			t: 1
		});
		const c = p[p.length - 1];
		const f = m ? [
			[c[0], c[1] - .02 * k],
			[c[0] + .05 * k, c[1] + .07 * k],
			[c[0] - .02 * k, c[1] + .16 * k]
		] : [
			[c[0] - .1 * k, c[1] + .1 * k],
			[c[0], c[1] - .1 * k],
			[c[0] + .12 * k, c[1] + .06 * k]
		];
		o.push({
			f,
			k: 0
		}, {
			f,
			k: m ? .45 : .85,
			t: m ? 1 : 2
		}, {
			p: [...f, f[0]],
			c: true,
			fino: true,
			t: m ? 5 : 1
		});
	}
	return o;
};
const DE_JOELHOS = (d, i) => ({
	le: [d * 16, d * -84],
	ld: [d * 4, d * -88],
	be: [d * 40, d * 60],
	bd: [d * 44, d * 66],
	inc: d * i
});
const naBeira = (R, t, s) => {
	const v = (x) => (s ? .12 : 1) * sopro$2(t, x * 9);
	poe$1(R, -2.15, 0, 7.4, (x, y, k) => s ? figura(x, y, 1.6 * k, {
		...EM_PE,
		be: [-8, -3],
		bd: [10, 5],
		inc: 5,
		cab: 14
	}, {
		...POVO$1[0],
		rosto: 1,
		vento: .1
	}) : [...figura(x, y, 1.6 * k, {
		...DE_JOELHOS(1, 24 + 4 * Math.sin(t * 2.2)),
		cab: 6
	}, {
		...POVO$1[0],
		rosto: 1,
		vento: v(1),
		pegaD: [
			x + .62 * k,
			y - .02 * k + .07 * k * Math.sin(t * 2.2),
			-1
		],
		pegaE: [
			x + .5 * k,
			y - .14 * k,
			-1
		]
	}), ...jarro(x + .75 * k, y + .42 * k + .07 * k * Math.sin(t * 2.2), .6 * k, 38)]);
	for (const [x, z, h, n] of [
		[
			-2.5,
			9.4,
			.62,
			0
		],
		[
			-3.1,
			9.9,
			.8,
			1
		],
		[
			-2.3,
			10.3,
			.5,
			2
		]
	]) poe$1(R, x, 0, z, (a, b, k) => jarro(a, b, h * k, s && n === 2 ? 96 : 0));
	for (let r = 0; r < 4; r++) for (let n = 0; n < 5; n++) poe$1(R, -2.3 - n * .62, 0, 12.2 + r * 1.2, (x, y, k) => horta(x + .1 * k * (r % 2), y, k * (.9 + .3 * hash(r, n)), t, s, r * 5 + n));
	poe$1(R, -3.4, 0, 18.6, (x, y, k) => figura(x, y, 1.7 * k, s ? {
		...EM_PE,
		cab: 12,
		inc: 3
	} : andando(t * 5, 1), {
		...POVO$1[1],
		jarro: !s,
		rosto: 1,
		vento: v(3)
	}));
	poe$1(R, 2.25, 0, 5.6, (x, y, k) => figura(x, y, 1.72 * k, s ? {
		...EM_PE,
		cab: -12,
		inc: -3
	} : {
		...andando(t * 5.4, -1),
		bd: [30, 60]
	}, {
		...POVO$1[3],
		rosto: -1,
		vento: v(6)
	}));
	poe$1(R, 2.2, 0, 10.6, (x, y, k) => {
		if (s) return figura(x, y, 1.62 * k, {
			...EM_PE,
			be: [-16, 10],
			bd: [12, -8],
			inc: -4,
			cab: -14
		}, {
			...POVO$1[2],
			rosto: -1,
			vento: .1
		});
		const m = .14 * k * Math.sin(t * 7);
		const pn = [
			[x - .55 * k + m, y - .1 * k],
			[x - .74 * k + m, y + .02 * k],
			[x - .9 * k, y + .26 * k],
			[x - .68 * k, y + .34 * k],
			[x - .5 * k, y + .12 * k]
		];
		return [
			...figura(x, y, 1.62 * k, {
				...DE_JOELHOS(-1, 26),
				cab: -4
			}, {
				...POVO$1[2],
				rosto: -1,
				vento: v(5),
				pegaE: [
					x - .72 * k + m,
					y - .02 * k,
					1
				],
				pegaD: [
					x - .56 * k + m,
					y - .1 * k,
					1
				]
			}),
			{
				f: pn,
				k: 0
			},
			{
				f: pn,
				k: .8
			},
			{
				p: [...pn, pn[0]],
				c: true
			},
			{
				p: [pn[1], [x - .7 * k, y + .28 * k]],
				apaga: true,
				fino: true
			}
		];
	});
	for (const [x, z, h, f] of [[
		2.9,
		14.5,
		1.12,
		0
	], [
		3.6,
		15.4,
		1.02,
		2
	]]) poe$1(R, x, 0, s ? z : z + 1.6 * (t * 1.1 % 2), (a, b, k) => figura(a, b, h * k, s ? {
		...EM_PE,
		cab: -12
	} : {
		...andando(t * 12 + f, 1, .8),
		be: f ? [-110, -150] : [40, 100]
	}, {
		crianca: true,
		saia: .1,
		listras: 1,
		cabelo: f ? "curto" : "pano",
		rosto: s ? -1 : 0,
		ri: s ? 0 : .8,
		vento: v(9)
	}));
	poe$1(R, 2.6, 0, 18.2, (a, b, k) => [...jarro(a, b, .7 * k), ...jarro(a + .55 * k, b + .05 * k, .5 * k)]);
	const y = s ? -1.5 : NIVEL;
	for (const [x, z, d] of [
		[
			-1.15,
			12.2,
			1
		],
		[
			-.75,
			13.6,
			1
		],
		[
			-1.2,
			15.4,
			1
		]
	]) poe$1(R, x + (s ? 0 : .25 * Math.sin(t * .8 + z)), y, z + (s ? 0 : .5 * t), (a, b, k) => pato(a, b, k * 1.2, t, d, s), .4);
	if (s) {
		poe$1(R, -.7, -1.5, 11.4, (a, b, k) => jarro(a, b, .62 * k, 172), .4);
		poe$1(R, -.55, -1.5, 8.2, (a, b, k) => peixe(a, b - .08 * k, 1.7 * k, .12, 0), .4);
		poe$1(R, .8, -1.5, 15.6, (a, b, k) => peixe(a, b - .06 * k, 1.3 * k, 2.8, 0), .4);
		poe$1(R, -1, -1.5, 17.4, (a, b, k) => cacoBarro(a, b, .2 * k, 1, 4), .4);
	} else {
		const u = cl((t - .9) / .75);
		if (u > 0 && u < 1) poe$1(R, .5, NIVEL, 11 + 1.4 * u, (a, b, k) => [...peixe(a, b - 1 * k * 4 * u * (1 - u) * .62, 1.05 * k, mix(-1, 1.1, u), .6 * Math.sin(t * 24))], .6);
		for (const [t0, z] of [[.9, 11], [1.65, 12.4]]) {
			const w = t - t0;
			if (w > 0 && w < .8) poe$1(R, .5, NIVEL, z, (a, b, k) => [{
				p: roda(a, b, (.15 + .7 * w) * k, 16, (.05 + .2 * w) * k),
				t: 2,
				fino: w > .4
			}, ...[
				-1,
				0,
				1
			].map((n) => ({
				dot: [
					a + n * .3 * w * k * 2,
					b - (.7 * w - 1.4 * w * w) * 2 * k,
					.3
				],
				t: 2
			}))], .5);
		}
	}
};
const naBeirada = (R, t, bate, z = 20.9) => poe$1(R, 1.8199999999999998, .04, z, (x, y, k) => {
	const a = bate * Math.sin(t * 8.5);
	const o = noQuadril(x, y - .03 * k, 1.16 * k, {
		le: [-80 - 8 * a, -6 - 30 * a],
		ld: [-74 + 8 * a, -4 + 30 * a],
		be: [-12, -26],
		bd: [34, 20],
		inc: 5 + 2 * a,
		cab: bate > .1 ? 5 * Math.sin(t * 3) : -13
	}, {
		...FILHA,
		rosto: -1,
		ri: bate > .1 ? .9 : 0,
		vento: .2 + .5 * sopro$2(t, 60)
	});
	if (bate > .1) for (let n = 0; n < 9; n++) {
		const w = (t * 1.9 + n * .21) % .62;
		const vx = -1.3 + 2.2 * hash(n, 5);
		o.push({
			dot: [
				x + (-.4 + vx * w) * k,
				y + (.36 - 2.4 * w + 4.6 * w * w) * k,
				.24 + .2 * hash(n, 2)
			],
			t: 2
		});
	}
	return o;
}, .3);
const CAM1 = (u) => {
	const e = suave(cl(u)) * .55 + cl(u) * .45;
	return {
		p: [
			mix(.1, .32, e),
			mix(.34, 1.2, e),
			mix(3.2, 18, e)
		],
		yaw: mix(0, -1.5, e),
		pitch: mix(1.5, -7, e),
		f: 62
	};
};
const naComporta = (R, t, s, forca) => {
	const q = R.L.ponto([
		0,
		.16,
		24.62
	]);
	const m = R.L.ponto([
		0,
		-.02 + s,
		23.9
	]);
	if (!q || !m) return;
	const h = 1.78 * q.k;
	R.bota(R.dist(0, .5, CZ) + .35, figura(q.x, q.y, h, {
		...EM_PE,
		le: [mix(-30, -10, s / .62), mix(34, 4, s / .62)],
		ld: [mix(32, 11, s / .62), mix(-34, -4, s / .62)],
		inc: 0,
		cab: 3 * Math.sin(t * 2)
	}, {
		...HOMEM,
		rosto: 0,
		vento: sopro$2(t, 40),
		pegaE: [
			m.x - .4 * m.k,
			m.y - .1 * m.k,
			1
		],
		pegaD: [
			m.x + .4 * m.k,
			m.y - .1 * m.k,
			-1
		]
	}), true);
};
const aAgua = (t) => {
	const s = .62 * salta(t, 2.75, 3.3);
	const ab = de(t, 2.8, 3.1);
	const { g } = oCanal(t, CAM1(t / 3.6), {
		agua: NIVEL,
		corre: 3.2 + 2.4 * ab,
		mais: (R) => {
			naBeira(R, t, false);
			pilares(R);
			naComporta(R, t, s, ab);
			comporta(R, s);
			naBeirada(R, t, 1);
			if (ab > 0) R.bota(R.dist(0, 0, CZ) - .6, Array.from({ length: 26 }, (_, k) => {
				const q = R.L.ponto([
					(hash(k, 1) * 2 - 1) * 1.3,
					-.33999999999999997,
					23.8 - .5 * hash(k, 3)
				]);
				return q ? respingo(q.x, q.y, q.k, t, k, ab) : [];
			}).flat(), true);
		}
	});
	return {
		g,
		dia: 1
	};
};
const seco = (t) => {
	const { g } = oCanal(20, CAM1(t / 4 * 1.25), {
		ceu: [...sol(26, 4, 4, t), ...nuvens(82 + t * .3)],
		mais: (R) => {
			naBeira(R, t, true);
			pilares(R, { toco: true });
			naBeirada(R, t, 0);
		}
	});
	return {
		g,
		dia: 1
	};
};
const pessoa = (R, x, y, z, h, p, r, v) => {
	const q = R.L.ponto([
		x,
		y,
		z
	]);
	if (!q || q.z < 2 || q.x < -14 || q.x > 134) return;
	const a = h * q.k;
	R.bota(R.dist(x, .8, z), [{
		f: roda(q.x + .1 * a, q.y, .2 * a, 12, .03 * a),
		k: 0
	}, ...figura(q.x, q.y, a, p, {
		...r,
		vento: v
	})], true);
};
const FILA = [
	[
		23.1,
		.3,
		POVO$1[1],
		1.72
	],
	[
		22.3,
		.66,
		POVO$1[2],
		1.62
	],
	[
		21.5,
		1,
		POVO$1[3],
		1.74
	],
	[
		20.7,
		1.3,
		POVO$1[0],
		1.6
	],
	[
		19.85,
		1.46,
		{
			crianca: true,
			saia: .1,
			listras: 1,
			cabelo: "pano"
		},
		1.15
	],
	[
		18.75,
		.15,
		VIZINHO,
		1.84
	]
];
const aFila = (R, t, cab) => FILA.forEach(([z, t0, r, h], n) => {
	const u = cl((t - t0 + .9) / 1);
	const x = mix(-6.4, r === VIZINHO ? -1.95 : -2.1 - .3 * (n % 3), 1 - (1 - u) ** 1.7);
	pessoa(R, x, 0, z, h, u < 1 ? andando(t * 8 + n, 1, .2) : {
		...EM_PE,
		be: [-10, -4],
		bd: [n % 3 ? 10 : 30, n % 3 ? 4 : -20],
		inc: 3,
		cab
	}, {
		...r,
		rosto: 1
	}, sopro$2(t, n * 9) * .6);
});
const CAM3 = mira([
	1,
	2.3,
	15.6
], [
	-.35,
	-.42,
	22
], 92);
const PX = .15;
const PZ = 21.6;
const quebrada = (t) => {
	const { g } = oCanal(20, CAM3, {
		ceu: [...sol(12, 0, 4, t), ...nuvens(90 + t)],
		mais: (R) => {
			pilares(R, { toco: true });
			aFila(R, t, 11);
			pessoa(R, 2.3, 0, 21.4, 1.16, {
				...EM_PE,
				be: [-12, 20],
				bd: [14, -20],
				cab: -14,
				inc: -3
			}, {
				...FILHA,
				rosto: -1
			}, sopro$2(t, 70));
			const q = R.L.ponto([
				PX,
				-1.5,
				PZ
			]);
			if (!q) return;
			const h = 1.78 * q.k;
			const olha = de(t, .9, 1.3);
			const bx = q.x + .4;
			const by = q.y - .36 * h - .6 * Math.sin(t * 2) * .3;
			const w = 1.5 * q.k;
			const a = -7 + 2 * Math.sin(t * 1.7);
			const at = naMao(bx, by, w, .5 * q.k, a);
			const mE = at(.1, .05);
			const mD = at(.9, .05);
			const pe = [{
				f: roda(q.x, q.y + .4, .22 * h, 14, .04 * h),
				k: 0
			}];
			const el = figura(q.x, q.y, h, {
				...EM_PE,
				le: [-9, -3],
				ld: [10, 5],
				cab: mix(4, -8, olha)
			}, {
				...HOMEM,
				rosto: olha > .5 ? -1 : 0,
				vento: sopro$2(t, 60),
				pegaE: [
					mE[0],
					mE[1],
					1
				],
				pegaD: [
					mD[0],
					mD[1],
					-1
				]
			});
			R.bota(R.dist(PX, 0, PZ) - 1.4, [
				...pe,
				...cacoLasca(q.x - .9 * q.k, q.y + .35 * q.k, .5 * q.k, .2),
				...cacoLasca(q.x + 1.1 * q.k, q.y - .1 * q.k, .36 * q.k, -.5),
				...el.slice(0, 0),
				...figuraComTabua(el, tabua(at, .55, {
					jD: true,
					n: 2
				}), mE, mD, h)
			], true);
		}
	});
	return {
		g,
		dia: 1
	};
};
const cacoLasca = (x, y, l, a) => {
	const c = Math.cos(a) * l;
	const s = Math.sin(a) * l * .4;
	const f = [
		[x - c, y - s],
		[x + c * .6, y + s - .14 * l],
		[x + c, y + s],
		[x - c * .9, y - s + .2 * l]
	];
	return [
		{
			f,
			k: 0
		},
		{
			f,
			k: .7,
			t: 1
		},
		{
			p: [...f, f[0]],
			fino: true
		}
	];
};
const figuraComTabua = (f, tb, a, b, h) => [
	...f,
	...tb,
	...[a, b].flatMap((m, n) => [
		-1,
		0,
		1
	].map((k) => ({
		p: [[m[0] + k * .016 * h, m[1] - .022 * h], [m[0] + k * .017 * h + (n ? -1 : 1) * .004 * h, m[1] + .022 * h]],
		e: .0125 * h,
		t: 3
	})))
];
const CAM4 = mira([
	-3.1,
	2.6,
	17.2
], [
	-.35,
	-.42,
	23
], 118);
const elaPartiu = (t) => {
	let bal = [60, 10];
	const { g } = oCanal(20, CAM4, {
		ceu: [...nuvens(94 + t)],
		mais: (R) => {
			pilares(R, { toco: true });
			pessoa(R, 2.35, 0, 21.9, 1.16, {
				...EM_PE,
				be: [-12, 30],
				bd: [14, -30],
				cab: -13,
				inc: -3
			}, {
				...FILHA,
				rosto: -1
			}, sopro$2(t, 70));
			const leva = suave((t - 1.35) / .65);
			const larga = suave((t - 2.25) / .5);
			const X = mix(-.5, -1.32, suave(leva / .6));
			const q = R.L.ponto([
				X,
				-1.5,
				22.6
			]);
			const e = R.L.ponto([
				.02,
				-.57,
				23.5
			]);
			if (!q || !e) return;
			const h = 1.78 * q.k;
			const er = suave(t / .55) * (1 - leva);
			const w = 1.45 * q.k;
			const hh = mix(.62 * q.k, .62 * q.k, leva);
			const lado = suave(leva / .6);
			const desce = suave((leva - .45) / .55);
			const bx = mix(q.x + .3, e.x, lado);
			const by = mix(mix(q.y - 1.16 * h, q.y - 1.27 * h, er), e.y, desce) + (t < 1.35 ? .4 * Math.sin(t * 5) : 0);
			const at = naMao(bx, by, w, mix(hh, 1.05 * q.k, desce), mix(-4 + 3 * Math.sin(t * 3), 0, leva));
			const mE = at(.12, .04);
			const mD = at(.86, .04);
			const pose = {
				...EM_PE,
				le: [-12, -4],
				ld: [14, 4],
				be: [-58 - 4 * Math.sin(t * 3), -112],
				bd: [58 + 4 * Math.sin(t * 3 + 1), 112],
				inc: mix(4 * leva, -2, larga),
				cab: -4 + 3 * Math.sin(t * 2.4) * larga
			};
			const mos = [];
			const el = figura(q.x, q.y, h, pose, {
				...HOMEM,
				aberta: larga > .4,
				rosto: leva > .3 && larga < .3 ? 1 : -1,
				vento: sopro$2(t, 60),
				...larga < .35 ? {
					pegaE: [
						mE[0],
						mE[1],
						1
					],
					pegaD: [
						mix(mD[0], at(.5, .1)[0], leva),
						mix(mD[1], at(.5, .1)[1], leva),
						leva > .5 ? 1 : -1
					]
				} : {}
			}, mos);
			const tb = tabua(at, .55, {
				jD: true,
				n: leva > .5 ? 3 : 2
			});
			R.bota(R.dist(X, 0, 22.6) - 1.4, [{
				f: roda(q.x, q.y + .4, .2 * h, 14, .04 * h),
				k: 0
			}, ...leva < .3 ? figuraComTabua(el, tb, mE, mD, h) : [...tb, ...el]], true);
			bal = [q.x, q.y - h * .93];
		}
	});
	const nuca = [];
	for (const [x, y, r, cab, c] of [[
		116,
		47,
		9,
		"curto",
		-7
	], [
		6,
		45,
		8.4,
		"coque",
		8
	]]) nuca.push(...longe$1(costas(x, y + .2 * Math.sin(t * 1.4 + x), r, {
		cab: c,
		cabelo: cab === "coque" ? "tranca" : cab,
		bordado: 1,
		vento: .1 + .05 * Math.sin(t * 2),
		t
	}), 1));
	g.push({
		i: nuca,
		ferve: 2
	});
	return {
		g,
		dia: 1,
		b: [{
			w: ["eu"],
			x: bal[0] - 21,
			y: bal[1] - 5,
			tx: bal[0] - 4,
			ty: bal[1] + 3,
			s: 1.45,
			k: salta(t, .8, 1.08)
		}]
	};
};
const RACHA5 = 2.2;
const osDedos = (t) => {
	const g = [];
	g.push({
		i: [
			...sol(103, 1, 4.2, t),
			...nuvens(70 + t),
			...passaros(t, 8, -1, 5, 1.3, 4)
		],
		ferve: 3,
		t: 0
	});
	const te = [];
	const q = rnd(61);
	for (let x = -8; x < 126; x += 13 + q() * 5) {
		const h = 9 + q() * 11;
		const w = 12 + q() * 6;
		const f = [
			[x, 40],
			[x, 36 - h],
			[x + w, 36 - h],
			[x + w, 40]
		];
		te.push({
			f,
			k: 0
		}, {
			f,
			k: .12,
			t: 5
		}, {
			p: f,
			t: 5
		}, {
			p: Array.from({ length: 13 }, (_, k) => [x + k * w / 12, 37.4 - h + k % 2 * 1.2]),
			fino: true,
			t: 5
		}, {
			f: [
				[x + w * .4, 28],
				[x + w * .4, 25],
				[x + w * .55, 25],
				[x + w * .55, 28]
			],
			k: 0
		});
	}
	g.push({
		i: te,
		ferve: 0
	});
	const TOPO = 40;
	const pa = [
		{
			f: [
				[-6, TOPO],
				[126, TOPO],
				[126, 64],
				[-6, 64]
			],
			k: 0
		},
		{
			f: [
				[-6, TOPO],
				[126, TOPO],
				[126, 64],
				[-6, 64]
			],
			k: .2,
			t: 5
		},
		{
			f: [
				[-6, TOPO],
				[126, TOPO],
				[126, 42.4],
				[-6, 42.4]
			],
			k: .5,
			t: 1
		},
		{
			p: [[-6, TOPO], [126, TOPO]],
			e: .9
		},
		{
			p: [[-6, 42.4], [126, 42.4]],
			e: .5
		}
	];
	for (let r = 0; r < 4; r++) {
		const y = 42.4 + r * 6;
		pa.push({
			p: [[-6, y + 6], [126, y + 6]],
			fino: true,
			t: 5
		});
		for (let k = 0; k < 9; k++) {
			const x = -4 + k * 16 + r % 2 * 8;
			pa.push({
				p: [[60 + (x - 60) * (1 + r * .05), y], [60 + (x - 60) * (1.05 + r * .05), y + 6]],
				fino: true,
				t: 5
			});
		}
	}
	pa.push({
		p: Array.from({ length: 23 }, (_, k) => [-6 + k * 6, 46.4 + .5 * Math.sin(k * 1.9)]),
		c: true,
		t: 4,
		e: .7
	});
	const L = [
		[
			6,
			31.5,
			1.85,
			POVO$1[1]
		],
		[
			25,
			30.5,
			1.4,
			POVO$1[2]
		],
		[
			45,
			34,
			.6,
			VIZINHO
		],
		[
			76,
			32,
			1.6,
			POVO$1[3]
		],
		[
			95,
			30.5,
			1.72,
			{
				...POVO$1[2],
				listras: 3
			}
		],
		[
			114,
			32.5,
			2,
			{
				...POVO$1[1],
				listras: 2
			}
		]
	];
	const fi = [];
	const fr = [];
	const tr2 = [];
	for (const [n, [x, h]] of [
		[15.5, 28],
		[35.5, 27.5],
		[61, 29],
		[85.5, 28],
		[104.5, 28.5]
	].entries()) tr2.push(...figura(x, 40.4, h, {
		...EM_PE,
		cab: x < 60 ? 9 : -9
	}, {
		...POVO$1[(n + 1) % 4],
		rosto: x < 58 ? 1 : x > 62 ? -1 : 0,
		vento: sopro$2(t, x)
	}));
	g.push({
		i: longe$1(tr2, 4),
		ferve: 3
	});
	L.forEach(([x, h, t0, r], n) => {
		const a = salta(t, t0, t0 + .32);
		const l = x < 60 ? 1 : -1;
		const tr = 1.4 * Math.sin(t * 6 + n) * cl(a);
		const viz = n === 2;
		const baixa = viz ? de(t, .05, .4) * (1 - .35 * de(t, .7, 1.1)) : 0;
		const [a1, a2] = [
			[34, 44],
			[70, 82],
			[52, 60],
			[84, 66],
			[40, 62],
			[58, 50]
		][n];
		const br = [l * (a1 * a + (1 - a) * 10) + tr, l * (a2 * a + (1 - a) * 4) + tr];
		const po = {
			...EM_PE,
			be: l > 0 ? [-14, -8] : br,
			bd: l > 0 ? br : [14, 8],
			inc: l * (1 + 3 * cl(a)),
			cab: l * (11 + 12 * baixa)
		};
		(viz ? fr : fi).push(...figura(x, 40.6, h, po, {
			...r,
			rosto: l,
			vento: .6 * sopro$2(t, x),
			...a > .25 ? l > 0 ? { dedoD: true } : { dedoE: true } : {}
		}));
	});
	g.push({
		i: fi,
		ferve: 2
	}, {
		i: fr,
		ferve: 2
	}, {
		i: pa,
		ferve: 0
	});
	g.push({
		i: costas(60, 48.6 + .2 * Math.sin(t * 1.6) + 1 * de(t, 2.2, 3), 4.7, {
			cab: 3 * Math.sin(t * .9) - 6 * de(t, 2.3, 3),
			cabelo: "curto",
			bordado: 1,
			vento: .14 + .08 * Math.sin(t * 2),
			t,
			faixa: true
		}),
		ferve: 2
	});
	const s = t - RACHA5;
	const ex = 82;
	const ey = 48.5;
	const po = [];
	if (s > -.3 && s < .32) for (const [k, a] of [
		.5,
		1.7,
		2.9,
		4,
		5.2
	].entries()) {
		const u = cl((s + .3) / .35);
		po.push({
			p: [
				0,
				1,
				2,
				3
			].map((n) => [ex + Math.cos(a + .3 * Math.sin(n * 2 + k)) * n * 2.6 * u, ey + Math.sin(a + .3 * Math.sin(n * 2 + k)) * n * 1.9 * u]),
			apaga: true,
			e: .9
		});
	}
	if (s > .1) {
		const v = s - .1;
		for (let k = 0; k < 90; k++) {
			const a = hash(k, 1) * TAU$4;
			const r = 7 * Math.sqrt(hash(k, 2));
			const cai = 3 * v + 11 * v * v * (.3 + .7 * hash(k, 3));
			const x = ex + Math.cos(a) * r * (1 + .5 * v) + 3 * v * (hash(k, 4) - .3);
			const y = ey + Math.sin(a) * r * .66 + cai;
			if (y < 62 && hash(k, 6) > v * .62) po.push(k % 5 ? {
				dot: [
					x,
					y,
					.4 * (1 - .4 * v)
				],
				t: k % 3 ? 1 : 3
			} : {
				f: roda(x, y, .9 * (1 - .5 * v), 5),
				k: .8,
				t: 2
			});
		}
	}
	g.push({ i: po });
	const kb = (a, b = 9) => salta(t, a, a + .28) * (1 - de(t, b, b + .3));
	return {
		g,
		dia: 1,
		b: [
			{
				w: ["eu"],
				x: ex,
				y: ey,
				tx: 66,
				ty: 50.5,
				s: 1.2 * (1 + .04 * (s > -.3 && s < .1 ? Math.sin(t * 60) : 0)),
				k: s < .12 ? 1 : 0
			},
			{
				w: ["ele"],
				x: 33,
				y: 0,
				tx: 42,
				ty: 11.5,
				s: 1.3,
				k: kb(.6)
			},
			{
				w: ["ele"],
				x: 13.5,
				y: 2,
				tx: 22,
				ty: 14,
				s: 1,
				k: kb(1.4)
			},
			{
				w: ["ele"],
				x: 88,
				y: 1,
				tx: 79,
				ty: 13,
				s: 1.05,
				k: kb(1.6)
			}
		]
	};
};
const ENCAIXA14 = .6;
const aguaVolta = (t) => {
	const s = t - 1.4;
	const nv = s < 0 ? void 0 : mix(-1.45, -.92, suave(s / 1.7));
	const cai = 1 - cl(t / ENCAIXA14) ** 2;
	const bat = t > ENCAIXA14 && t < 1 ? Math.exp(-(t - ENCAIXA14) * 9) * Math.sin((t - ENCAIXA14) * 50) : 0;
	const { g } = oCanal(t + 20, CAM3, {
		agua: nv,
		corre: 4.4,
		ceu: [...sol(12, 0, 4, t), ...nuvens(96 + t)],
		mais: (R) => {
			const ri = de(t, 1.6, 2);
			FILA.filter(([z, , r]) => r !== VIZINHO && z !== 20.7).forEach(([z, , r, h], n) => {
				const p = Math.max(0, Math.sin(t * 7 + n * 1.3)) * ri;
				pessoa(R, -2.05 - .25 * (n % 3), .1 * p, z, h, {
					...EM_PE,
					be: [mix(-10, n % 2 ? -158 : -12, ri), mix(-4, n % 2 ? -176 : -6, ri)],
					bd: [mix(12, n % 2 ? 14 : 158, ri), mix(4, n % 2 ? 6 : 176, ri)],
					inc: 4,
					cab: 8 - 6 * ri
				}, {
					...r,
					rosto: 1,
					ri
				}, sopro$2(t, n * 9));
			});
			pilares(R);
			const y0 = -1.5 + .55 * cai;
			R.bota(R.dist(0, .5, CZ) - .1, [...tabua(reta(R, -1.4, 1.4, y0, y0 + 1.75, 23.9), .6, {
				n: 5,
				k: .4
			})], true);
			if (s > -.1 && nv !== void 0) R.bota(R.dist(0, 0, CZ) - .7, Array.from({ length: 34 }, (_, k) => {
				const q2 = R.L.ponto([
					(hash(k, 1) * 2 - 1) * 1.35,
					nv + .03,
					23.7 - 1.2 * hash(k, 3)
				]);
				return q2 ? respingo(q2.x, q2.y, q2.k * 1.25, t, k, cl(s * 4 + .4)) : [];
			}).flat(), true);
			const f = de(t, 1.55, 2.2);
			const eles = [[
				-1,
				HOMEM,
				1
			], [
				1,
				VIZINHO,
				-1
			]].map(([d, r, l]) => ({
				d,
				r,
				l,
				q: R.L.ponto([
					d * mix(1.02, .46, f),
					-1.5,
					23.05
				]),
				m: R.L.ponto([
					d * .84,
					y0 + .98,
					23.88
				])
			}));
			for (const { d, r, l, q: q2, m } of [eles[1], eles[0]]) {
				const h = 1.78 * q2.k;
				const pulo = .5 * ri * Math.abs(Math.sin(t * 7 + d));
				const p = {
					...EM_PE,
					le: [-12, -2],
					ld: [12, 2],
					be: [mix(-24, -146, ri), mix(-50, -168 + 8 * Math.sin(t * 9), ri)],
					bd: [mix(24, 146, ri), mix(50, 168 + 8 * Math.sin(t * 9 + 1), ri)],
					inc: l * mix(8, 1, f),
					cab: l * (6 + 5 * ri * Math.sin(t * 8))
				};
				const om = eles[1].q;
				const { bracoE: _b, ...pg } = f < .3 ? {
					pegaE: [
						m.x - .24 * m.k,
						m.y,
						1
					],
					pegaD: [
						m.x + .24 * m.k,
						m.y,
						-1
					]
				} : l > 0 ? { pegaD: [
					om.x - .08 * h,
					om.y - .8 * h - pulo,
					1
				] } : { bracoE: 0 };
				R.bota(R.dist(d, 0, 23.05) - 1.2, figura(q2.x, q2.y - pulo, h, l < 0 && f >= .3 ? {
					...p,
					be: [-14, -8]
				} : p, {
					...r,
					rosto: l,
					ri: ri * .9,
					vento: sopro$2(t, d * 30),
					...pg
				}), true);
				if (nv !== void 0) {
					const w = R.L.ponto([
						d * mix(1.02, .46, f),
						nv,
						23.05
					]);
					if (w) {
						const hh = Math.max(0, q2.y - w.y) + .06 * h;
						const fz = [
							[w.x - .5 * w.k, w.y],
							[w.x + .5 * w.k, w.y],
							[w.x + .5 * w.k, w.y + hh],
							[w.x - .5 * w.k, w.y + hh]
						];
						const on = (a, b) => ({
							p: [
								0,
								1,
								2,
								3,
								4
							].map((k) => [w.x + (a + k * .12) * w.k, w.y + b * w.k + .03 * w.k * Math.sin(t * 8 + k * 2 + a * 9)]),
							c: true,
							t: 2
						});
						R.bota(R.dist(d, 0, 23.05) - 1.3, [
							{
								f: fz,
								k: 0
							},
							{
								f: fz,
								k: .05,
								t: 4
							},
							on(-.46, 0),
							on(-.1, .05),
							on(-.3, .13)
						], true);
					}
				}
			}
			const pu = ri * Math.abs(Math.sin(t * 6)) * .22;
			pessoa(R, 2.3, pu, 21.4, 1.16, {
				...EM_PE,
				be: [mix(-12, -150, ri), mix(-6, -170, ri)],
				bd: [mix(12, 150, ri), mix(6, 172, ri)],
				cab: -8
			}, {
				...FILHA,
				rosto: -1,
				ri
			}, sopro$2(t, 70));
		}
	});
	const zo = 1 + .42 * suave((t - .95) / 1.3);
	if (zo > 1.001) for (const x of g) x.esc = [
		zo,
		63,
		-6
	];
	if (bat) for (const x of g) x.dy = .6 * bat;
	return {
		g,
		dia: 1
	};
};
// src/ui/conto/noitefeita3.ts
const TAU$3 = Math.PI * 2;
const palma = (b, ang, c, l) => {
	const a = ang * Math.PI / 180;
	const at = (p, q) => [b[0] + (p * l * Math.cos(a) + q * Math.sin(a)) * c, b[1] + (p * l * Math.sin(a) - q * Math.cos(a)) * c];
	const f = [tubo([
		[...b, .17 * c],
		[...at(0, .2), .225 * c],
		[...at(.01, .42), .235 * c]
	])];
	for (const [p, q, d] of [
		[
			-.19,
			.84,
			-.46
		],
		[
			-.065,
			.98,
			-.16
		],
		[
			.065,
			1,
			.15
		],
		[
			.19,
			.9,
			.43
		]
	]) f.push(tubo([
		[...at(p, .44), .07 * c],
		[...at(mix(p, d, .55), .7), .06 * c],
		[...at(d, q - .05), .046 * c]
	]));
	f.push(tubo([
		[...at(.12, .14), .1 * c],
		[...at(.36, .32), .074 * c],
		[...at(.55, .45), .055 * c]
	]));
	return {
		f,
		r: [
			-.12,
			0,
			.12
		].map((p) => ({
			p: [at(p, .5), at(p * 1.15, .62)],
			apaga: true,
			fino: true
		}))
	};
};
const punho = (b, c, R, ang, l) => {
	const a = ang * Math.PI / 180;
	const at = (p, q) => [c[0] + (p * l * Math.cos(a) + q * Math.sin(a)) * R, c[1] + (p * l * Math.sin(a) - q * Math.cos(a)) * R];
	const f = [tubo([
		[...b, .52 * R],
		[...at(-.35, -.25), .66 * R],
		[...at(-.3, .3), .62 * R]
	])];
	[
		.68,
		.24,
		-.2,
		-.62
	].forEach((q, n) => f.push(tubo([
		[...at(-.45, q), .27 * R],
		[...at(.45, q), .27 * R],
		[...at(.8 - .05 * n, q - .03), .22 * R]
	])));
	const r = [
		.46,
		.02,
		-.41
	].map((q) => ({
		p: [
			at(-.3, q + .04),
			at(.3, q),
			at(.98, q - .02)
		],
		c: true,
		apaga: true,
		e: .12 * R
	}));
	r.push({
		p: [
			at(-.62, .62),
			at(-.5, .2),
			at(-.2, -.05)
		],
		c: true,
		apaga: true,
		fino: true
	});
	return {
		f,
		r
	};
};
const candeia = (x, y, s, t, n) => {
	const f = 1 + .2 * Math.sin(t * 13 + n * 3) + .1 * Math.sin(t * 29 + n);
	return [
		{
			f: roda(x, y - .8 * s, 5.2 * s, 16, 3.4 * s),
			k: .13 + .03 * f,
			t: 6,
			v: true
		},
		{
			f: roda(x, y - .8 * s, 2.7 * s, 14, 2 * s),
			k: .2,
			t: 6,
			v: true
		},
		{
			f: [
				[x - 1.1 * s, y - .35 * s],
				[x + 1.1 * s, y - .35 * s],
				[x + .7 * s, y + .3 * s],
				[x - .7 * s, y + .3 * s]
			],
			k: .9
		},
		{
			f: [
				[x - .42 * s, y - .4 * s],
				[x + .15 * s * Math.sin(t * 11 + n), y - 1.9 * s * f],
				[x + .42 * s, y - .4 * s]
			],
			k: 1,
			t: 6
		}
	];
};
const aEspera = (t) => {
	const R = new Risco(daBeira(118, 2.2, -4, 7, 74));
	const psi = linha(t, [
		[0, 8],
		[1.7, 47],
		[2.3, 45],
		[3.9, 74],
		[4.4, 72],
		[6.4, 38]
	]) + .5 * Math.sin(t * 9);
	const LY = 32;
	const casa = acima(casaTomba(R, psi, -18 * cl(psi / 45), { luz: .34 }), 33).map((q) => "p" in q && !q.apaga && !q.fino ? {
		...q,
		t: 5
	} : q);
	const pf = (x) => LY + .5 * Math.sin(x * .4) + 13 * cl((Math.abs(x - 60) - 40) / 34) ** 1.5;
	const lin = Array.from({ length: 34 }, (_, k) => [-6 + k * 4, pf(-6 + k * 4)]);
	const mo = [
		{
			f: [
				...lin,
				[126, 64],
				[-6, 64]
			],
			k: 0
		},
		{
			f: [
				...lin,
				[126, 64],
				[-6, 64]
			],
			k: .12,
			t: 4
		},
		{
			p: lin,
			c: true,
			e: .6,
			t: 5
		}
	];
	for (let k = 0; k < 46; k++) {
		const x = hash(k, 2) * 130 - 5;
		const y = pf(x) + 1.6 + 9 * hash(k, 4);
		mo.push({
			p: [
				[x - .6, y - 1.1],
				[x, y],
				[x + .5, y - 1.3]
			],
			c: true,
			fino: true,
			t: 4
		});
	}
	const bs = Array.from({ length: 17 }, (_, k) => {
		const u = (t * .16 + hash(k, 3)) % 1;
		return [
			26 + hash(k, 1) * 68 + 4 * u,
			33.5 - (3 + 13 * hash(k, 5)) * u,
			(2.2 + 4.2 * hash(k, 7)) * (.5 + .7 * u)
		];
	});
	const po = acima(massa(bs, .52, t, {
		tons: [4, 5],
		e: .3
	}), 32.6);
	const tr = [];
	const RS = [
		POVO$1[2],
		POVO$1[1],
		POVO$1[0],
		POVO$1[3],
		{
			...POVO$1[2],
			cabelo: "coque"
		},
		POVO$1[1]
	];
	const fila = (n, y, h, x0, dx, sd) => {
		for (let k = 0; k < n; k++) {
			const x = x0 + k * dx + (hash(k, sd) - .5) * dx * .35;
			if (Math.abs(x - 62) < (sd === 2 ? 4.4 : 0)) continue;
			const cr = hash(k, sd + 9) > .8;
			const hh = h * (cr ? .8 : 1);
			const b = Math.sin(t * 1.3 + k * 2.1 + sd);
			tr.push(...acima(figura(x, y + hh * .42, hh, {
				...EM_PE,
				be: [-20, 30],
				bd: [20, -30],
				inc: 1.4 * b,
				cab: 3 * b + (hash(k, sd + 3) - .5) * 14
			}, {
				...RS[(k * 5 + sd) % 6],
				crianca: cr,
				rosto: 2,
				vento: sopro$2(t, x) * .6
			}), y));
			if (hash(k, sd + 5) > .42) tr.push(...candeia(x + dx * .5, y, h / 22, t, k + sd * 7));
		}
	};
	fila(15, 40.5, 15, 3, 8.2, 1);
	fila(11, 45.5, 21, 0, 11.8, 2);
	const fi = comFaixaNoPulso(62, 46.5, 21, {
		...EM_PE,
		be: [-12, 4],
		bd: [15, 6],
		cab: 1.5 * Math.sin(t * .8)
	}, {
		...FILHA,
		cabeca: 1.2,
		rosto: 2,
		vento: .1 + .6 * sopro$2(t, 62)
	}, t);
	const nu = [];
	for (const [x, y, r, c, cab] of [
		[
			11,
			50,
			5.4,
			"tranca",
			6
		],
		[
			30,
			51.5,
			5.8,
			"curto",
			3
		],
		[
			89,
			51,
			5.8,
			"coque",
			-4
		],
		[
			109,
			50,
			5.4,
			"curto",
			-7
		]
	]) nu.push(...costas(x, y + .15 * Math.sin(t * 1.3 + x), r, {
		cab: cab + 1.2 * Math.sin(t * .9 + x),
		cabelo: c,
		bordado: 1,
		vento: .12 + .06 * Math.sin(t * 2 + x),
		t
	}));
	for (const [x, y, n] of [
		[
			21,
			53,
			1
		],
		[
			99,
			52.6,
			2
		],
		[
			48,
			54,
			3
		],
		[
			75,
			54,
			4
		]
	]) nu.push(...candeia(x, y, 1.35, t, n));
	return { g: [
		{
			i: ceu(20 + t * .4, {
				ate: 40,
				anda: .4
			}),
			ferve: 4
		},
		{
			i: casa,
			ferve: 3
		},
		{
			i: po,
			ferve: 3
		},
		{
			i: mo,
			ferve: 0
		},
		{
			i: tr,
			ferve: 3
		},
		{
			i: fi,
			ferve: 2
		},
		{
			i: nu,
			ferve: 3
		}
	] };
};
const CAI12 = 1.82;
const lugar12 = [
	-122,
	-111,
	-101,
	-90,
	-80,
	-69,
	-58,
	-47,
	46,
	57,
	80,
	91,
	102,
	113
];
const aManha = (t) => {
	const R = new Risco(daBeira(98, 60, -1, -22, 64));
	R.dia = true;
	const luz = mix(.5, 1, de(t, 0, 4));
	const s = t - 2.3;
	const psi = t < CAI12 ? 45 + 4.6 * Math.sin((t - .15) * 7.4) * mix(1, .5, cl(t / 1.8)) - 3 * de(t, 1.6, CAI12) : s < 0 ? 42 * (1 - cl((t - CAI12) / .48) ** 2) : 1.5 * Math.abs(Math.sin(s * 13)) * Math.exp(-s * 7);
	const casa = casaTomba(R, Math.max(0, psi), -16 * cl(psi / 45), { luz: .6 + .4 * luz });
	const pc = (p) => {
		const q = R.L.ponto(p);
		return q ? [
			q.x,
			q.y,
			q.k
		] : [
			60,
			40,
			1
		];
	};
	const v = 1 - de(t, 0, 1.7);
	const b = s > 0 ? cl(s / .5) * (1 - de(s, .5, 2.2)) : 0;
	const bs = [];
	for (let k = 0; k < 30; k++) {
		const a = k / 30 * TAU$3 + hash(k, 1);
		const p = pc([
			MEIO$1[0] + Math.sin(a) * (23 + 9 * hash(k, 2)),
			2 + 5 * hash(k, 3) * Math.max(v, b),
			MEIO$1[1] - Math.cos(a) * (23 + 9 * hash(k, 2))
		]);
		bs.push([
			p[0] + .5 * Math.sin(t + k),
			p[1],
			p[2] * (2 + 4.4 * hash(k, 5)) * (.4 + .6 * Math.max(v, b))
		]);
	}
	const po = Math.max(v, b) > .05 ? massa(bs, .58 * Math.max(v, b), t, { e: .4 }) : [];
	const ge = [];
	const RS = [
		POVO$1[1],
		POVO$1[2],
		VIZINHO,
		POVO$1[0],
		POVO$1[3],
		POVO$1[2],
		POVO$1[1],
		POVO$1[2],
		POVO$1[0],
		POVO$1[3],
		POVO$1[2],
		POVO$1[1],
		POVO$1[0],
		POVO$1[3]
	];
	lugar12.forEach((g, n) => {
		const p = pc(noAnel(48 + 2.5 * hash(n, 4), ALTO, g * .82));
		const h = 4.7 * p[2] * 1.25;
		const u = suave((t - 2.5 - .5 * hash(n, 6)) / .4);
		const fe = u * (n % 3 === 0 ? 1 : 0);
		const pose = {
			...EM_PE,
			be: [mix(-18, -150, fe), mix(-6, -168 + 8 * Math.sin(t * 9), fe)],
			bd: [mix(18, n % 2 ? 24 : 60, u), mix(6, n % 2 ? 10 : 150, u)],
			cab: 3 * Math.sin(t * 1.2 + n)
		};
		const y = p[1] + .2;
		const f = figura(p[0], y + (1 - u) * .42 * h, h, pose, {
			...RS[n],
			rosto: 2,
			vento: .2 + sopro$2(t, n * 8)
		});
		ge.push(...u < 1 ? acima(f, y) : f);
		if (n % 3 === 1) ge.push(...candeia(p[0] + 3.4, y, .62, t, n).slice(2, 3));
	});
	const pu = de(t, 2.7, 3);
	ge.push(...comFaixaNoPulso(103, 57 - .8 * pu * Math.abs(Math.sin(t * 7)), 21.5, {
		...EM_PE,
		be: [mix(-12, -62, pu), mix(0, -140 + 14 * Math.sin(t * 9), pu)],
		bd: [mix(13, 18, pu), 8],
		cab: -6
	}, {
		...FILHA,
		cabeca: 1.32,
		rosto: 2,
		vento: .1 + .5 * sopro$2(t, 100)
	}, t));
	const h0 = R.L.ponto([
		MEIO$1[0],
		0,
		1400
	]);
	const hy = h0 ? h0.y : 4;
	const C = [
		...sol(26, hy + 3 - 7.5 * de(t, 0, 5), 5, t),
		...nuvens(t + 44).map((q) => q),
		...ceu(4, {
			ate: 8,
			anda: 0
		}).filter((_, k) => hash(k, 3) > de(t, 0, 1.6))
	];
	const treme = s > 0 && s < .5 ? 1.1 * Math.exp(-s * 8) * Math.sin(s * 62) : 0;
	const g = [
		{
			i: C,
			ferve: 3,
			t: 0
		},
		{
			i: emVolta$1(R),
			ferve: 0
		},
		{
			i: covaPerto(R, luz),
			ferve: 0
		},
		{
			i: casa,
			ferve: psi > .5 ? 2 : 0
		},
		{
			i: po,
			ferve: 2
		},
		{ i: t > 2.35 ? poeira(...pc([
			MEIO$1[0],
			2,
			MEIO$1[1] - 26
		]).slice(0, 2), 22, s, {
			n: 16,
			r: 3,
			vida: .9,
			sobe: 6
		}) : [] },
		{
			i: ge,
			ferve: 2
		}
	];
	if (t > 3) {
		const u = t - 3;
		g.push({
			i: [...passaros(t, 34 + 15 * u, 27 - 11 * u, 7, 2, 3), ...passaros(t + 2, 70 + 12 * u, 24 - 12 * u, 5, 1.7, 3)],
			ferve: 1
		});
	}
	if (treme) for (const x of g) x.dy = treme;
	return {
		g,
		dia: mix(.12, .62, de(t, 0, 4))
	};
};
const casaNaCova = () => {
	const R = new Risco(daBeira(84, 74, 0, -36, 50));
	R.dia = true;
	const h0 = R.L.ponto([
		MEIO$1[0],
		0,
		1400
	]);
	return {
		g: [
			{
				i: sol(22, (h0 ? h0.y : 0) - 6, 4, 3),
				ferve: 0
			},
			{
				i: emVolta$1(R),
				ferve: 0
			},
			{
				i: covaPerto(R, 1),
				ferve: 0
			},
			{
				i: casaTomba(R, 0),
				ferve: 0
			}
		],
		dia: .6
	};
};
const VIZ13 = 5;
const QUEM = [
	{
		g: 114,
		t0: 1.8,
		r: {
			...FILHA,
			ri: .9
		},
		h: .92,
		d: .04,
		be: [-26, -20],
		bd: [30, 20]
	},
	{
		g: 158,
		t0: 2.4,
		r: {
			...POVO$1[0],
			ri: .6
		},
		be: [-30, 0],
		bd: [34, 6]
	},
	{
		g: 200,
		t0: 2.55,
		r: {
			...POVO$1[1],
			ri: .9
		},
		be: [-24, -8],
		bd: [30, -10],
		acena: true
	},
	{
		g: 234,
		t0: 2.7,
		r: {
			...POVO$1[2],
			ri: .5
		},
		be: [-34, 10],
		bd: [30, -10]
	},
	{
		g: 50,
		t0: 2.84,
		r: {
			...POVO$1[2],
			cabelo: "coque",
			ri: .5
		},
		be: [-34, 10],
		bd: [34, -10]
	},
	{
		g: 346,
		t0: 2.1,
		r: {
			...VIZINHO,
			ri: .4
		},
		h: 1.42,
		d: -.03,
		be: [-24, -8],
		bd: [22, 8],
		gi: -60
	},
	{
		g: 270,
		t0: 2.95,
		r: {
			...POVO$1[3],
			ri: .6
		},
		be: [-24, -8],
		bd: [22, 8]
	}
];
const asCabecas = (t) => {
	const z = suave((t - 1.45) / 1.25);
	const CX = mix(64, 65, z);
	const CY = mix(15, 19, z);
	const RB = mix(4.7, 18.4, z);
	const TE = RB * 2.05;
	const bo = [];
	const nR = (r, n = 40) => roda(CX, CY, r, n);
	bo.push({
		f: nR(RB),
		k: 0
	}, {
		f: nR(RB),
		k: .86,
		t: 1
	});
	for (let k = 0; k < 3; k++) {
		const x = CX - RB * .6 + (k * .45 + t * .03) % 1.2 * RB;
		const y = CY - RB * (.35 - k * .32);
		bo.push({
			p: [
				0,
				1,
				2,
				3,
				4
			].map((n) => [x + n * RB * .13, y - Math.sin(n / 4 * Math.PI) * RB * .07]),
			c: true,
			apaga: true,
			fino: true
		});
	}
	const cu = 1 - (1 - cl((t - 3.6) / 1.15)) ** 1.8;
	const seg = de(t, 5.25, 5.5);
	const bal = 3.4 * Math.sin((t - 3.6) * 3.1) * (1 - .88 * seg);
	const BZ = [
		[CX + RB * .52, CY - RB * .86],
		[CX - 2, CY - 1],
		[63.5, 36],
		[68, 57]
	];
	const cd = (u) => {
		const v = 1 - u;
		const q = [0, 1].map((k) => v * v * v * BZ[0][k] + 3 * v * v * u * BZ[1][k] + 3 * v * u * u * BZ[2][k] + u * u * u * BZ[3][k]);
		return [
			q[0] + bal * u * u,
			q[1],
			mix(.9, 2.5, u ** 1.25)
		];
	};
	const PG = cd(.79);
	const QG = cd(.73);
	const aG = Math.atan2(QG[0] - PG[0], PG[1] - QG[1]) * 180 / Math.PI;
	const ca = [];
	const vz = [];
	const H = RB * 1.95;
	QUEM.forEach(({ g, t0, r, h, d, be, bd, acena, gi }, n) => {
		const u = 1 - (1 - cl((t - t0) / .3)) ** 2;
		if (u <= 0) return;
		const hh = H * (h ?? 1);
		const a = g * Math.PI / 180;
		const b = Math.sin(t * 3 + n * 2);
		const dist = RB * mix(1.5, .63 + (d ?? 0) + .03 * b, u);
		const hx = CX + Math.cos(a) * dist;
		const hy = CY + Math.sin(a) * dist;
		const cr = !!r.crianca;
		const ace = acena ? de(t, t0 + .35, t0 + .6) : 0;
		const on = 24 * Math.sin(t * 9);
		const pose = {
			...EM_PE,
			be,
			bd: acena ? [mix(bd[0], 118 + .4 * on, ace), mix(bd[1], 152 + on, ace)] : bd,
			cab: 4 * b,
			inc: 0
		};
		const pe = hy + hh * (cr ? .905 : .925);
		const f = (n === 0 ? comFaixaNoPulso(hx, pe, hh, pose, {
			...r,
			rosto: 0,
			vento: .2 * b
		}, t) : figura(hx, pe, hh, pose, {
			...r,
			rosto: 0,
			vento: .2 * b,
			cheio: .3,
			...acena ? { aberta: true } : {}
		})).map((q) => q.t === 3 || "p" in q && q.apaga ? q : "f" in q && q.k > .7 ? {
			...q,
			k: n === VIZ13 ? .95 : .84,
			t: n === VIZ13 ? 1 : 0
		} : {
			...q,
			t: q.t === void 0 || q.t < 4 ? 5 : q.t
		});
		ca.push(...vira(f, gi ?? g - 90, hx, hy));
		if (n === VIZ13 && t > 3.3) {
			const vem = de(t, 3.3, 3.58);
			const da = t < 4.75 ? .035 * Math.sin((t - 3.6) * 11) : 0;
			for (const [v, sx, sy] of [[
				.1 + da,
				11,
				-2.6
			], [
				.3 - da,
				5.6,
				9.4
			]]) {
				const q = cd(v);
				const q2 = cd(v + .02);
				const o = [hx + sx, hy + sy];
				const c = [mix(o[0], q[0], mix(.35, 1, vem)), mix(o[1], q[1], mix(.35, 1, vem))];
				const dl = Math.hypot(o[0] - c[0], o[1] - c[1]) || 1;
				const m = punho([c[0] + (o[0] - c[0]) / dl * 2.1, c[1] + (o[1] - c[1]) / dl * 2.1], c, 1.85, Math.atan2(q[0] - q2[0], q2[1] - q[1]) * 180 / Math.PI, -1);
				vz.push(...uniao([tubo([
					[
						o[0],
						o[1],
						1.5
					],
					[
						mix(o[0], c[0], .4),
						mix(o[1], c[1], .4),
						1.4
					],
					[
						c[0] + (o[0] - c[0]) / dl * 1.8,
						c[1] + (o[1] - c[1]) / dl * 1.8,
						.95
					]
				]), ...m.f], {
					k: .95,
					e: .32,
					halo: .5
				}), ...m.r);
			}
		}
	});
	const te = [];
	const Q = (s) => {
		const m = TE * s;
		const cy = CY + (s - 1) * 5;
		return [
			[CX - m, cy - m],
			[CX + m, cy - m],
			[CX + m, cy + m],
			[CX - m, cy + m]
		];
	};
	const furo = nR(RB, 40).reverse();
	const q1 = Q(1);
	const teto = [
		...q1,
		q1[0],
		...furo,
		q1[0]
	];
	te.push({
		f: teto,
		k: 0
	}, {
		f: teto,
		k: .22,
		t: 5
	});
	const lab = [...nR(RB * 1.14), ...furo];
	te.push({
		f: lab,
		k: .62,
		t: 1,
		v: true
	});
	for (let k = 0; k < 20; k++) {
		const a = k / 20 * TAU$3;
		te.push({
			p: [[CX + Math.cos(a) * RB, CY + Math.sin(a) * RB], [CX + Math.cos(a) * RB * 1.14, CY + Math.sin(a) * RB * 1.14]],
			apaga: true,
			fino: true
		});
	}
	te.push({
		p: nR(RB),
		e: .8
	}, {
		p: nR(RB * 1.14),
		e: .4,
		t: 1
	});
	for (let k = 1; k < 6; k++) {
		const y = q1[0][1] + k / 6 * 2 * TE;
		const m = Math.sqrt(Math.max(0, (RB * 1.18) ** 2 - (y - CY) ** 2));
		if (m > 0) te.push({
			p: [[CX - TE, y], [CX - m, y]],
			fino: true,
			t: 5
		}, {
			p: [[CX + m, y], [CX + TE, y]],
			fino: true,
			t: 5
		});
		else te.push({
			p: [[CX - TE, y], [CX + TE, y]],
			fino: true,
			t: 5
		});
	}
	const S = z < .6 ? [
		1,
		1.28,
		1.66,
		2.2,
		3,
		4.4,
		6.4,
		9.6
	] : [
		1,
		1.28,
		1.66,
		2.2,
		3,
		4.4
	];
	for (let w = 0; w < 4; w++) {
		for (let k = 0; k < S.length - 1; k++) {
			const a = Q(S[k]);
			const b = Q(S[k + 1]);
			const at = (p, u) => [mix(p[w][0], p[(w + 1) % 4][0], u), mix(p[w][1], p[(w + 1) % 4][1], u)];
			const f = [
				at(a, 0),
				at(a, 1),
				at(b, 1),
				at(b, 0)
			];
			const l = [
				.1,
				.13,
				.2,
				.15
			][w] * Math.max(.35, 1 - k * .12);
			te.push({
				f,
				k: 0
			}, {
				f,
				k: l,
				t: 5
			}, {
				p: [at(a, 0), at(a, 1)],
				fino: k > 0,
				e: .5,
				t: k ? 5 : 1
			});
			for (let m = 0; m < 5; m++) {
				const u = (m + k % 2 * .5 + .25) / 5;
				if (u < 1) te.push({
					p: [at(a, u), at(b, u)],
					fino: true,
					t: 5
				});
			}
		}
		te.push({
			p: [Q(1)[w], Q(S[S.length - 1])[w]],
			e: .5,
			t: 5
		});
	}
	const lz = [{
		f: [
			[CX - RB, CY + 2],
			[CX + RB, CY + 2],
			[CX + RB * 1.6 + 10, 64],
			[CX - RB * 1.6 - 14, 64]
		],
		k: .1,
		t: 1,
		v: true
	}];
	for (let k = 0; k < 34; k++) {
		const u = (hash(k, 1) + t * (.05 + .06 * hash(k, 2))) % 1;
		const r = RB * (.9 + 1.2 * u) * (hash(k, 3) * 2 - 1);
		lz.push({
			dot: [
				CX + r + Math.sin(t + k),
				CY + u * 50,
				.14 + .24 * u
			],
			t: 1
		});
	}
	const RC = 9.6;
	const X = 33;
	const Y = 41 + 2.4 * z + .2 * Math.sin(t * 1.7);
	const tapa = suave(t / .45) * (1 - suave((t - 1.35) / .75));
	const pega = suave((t - 4.75) / .6);
	const CM = 8.4;
	const om = [49.8, Y + 2.5 * RC];
	const fecha = pega > .9;
	const pA = [mix(74, CX + 1.6 + .4 * Math.sin(t * 6), tapa), mix(78, CY + 5 + .3 * Math.sin(t * 5), tapa)];
	const pP = [PG[0] + 3.6, PG[1] + 4.2];
	const pu = [mix(pA[0], pP[0], pega), mix(pA[1], pP[1], pega)];
	const co = [mix(mix(80, 72, tapa), 80, pega), mix(mix(88, 44, tapa), 60, pega)];
	const mo = fecha ? punho(pu, PG, 3.1, aG, -1) : palma(pu, mix(mix(10, -7, tapa), -24, pega), CM, 1);
	const pano = [tubo([
		[
			om[0] - 3,
			om[1] + 1,
			4.6
		],
		[
			mix(om[0], co[0], .4),
			mix(om[1], co[1], .4) + .4,
			3.7
		],
		[
			mix(om[0], co[0], .62),
			mix(om[1], co[1], .62) + .3,
			3.2
		]
	])];
	const pele = [tubo([
		[
			mix(om[0], co[0], .4),
			mix(om[1], co[1], .4),
			2.2
		],
		[
			mix(om[0], co[0], .75),
			mix(om[1], co[1], .75),
			2.15
		],
		[
			co[0],
			co[1],
			1.85
		],
		[
			mix(co[0], pu[0], .3),
			mix(co[1], pu[1], .3),
			1.95
		],
		[
			pu[0],
			pu[1],
			1.25
		]
	]), ...mo.f];
	const el = costas(X, Y, RC, {
		cab: mix(5, 9, z) + 1.2 * Math.sin(t * 1.1),
		cabelo: "curto",
		bordado: 1,
		vento: .05,
		t,
		pano,
		pele,
		cheio: .62
	});
	const visivel = Math.max(tapa, pega) > .02;
	const co2 = [];
	const co3 = [];
	const co4 = [];
	if (t > 3.6) {
		const N = 40;
		const p = [];
		for (let k = 0; k <= N; k++) {
			const q = cd(k / N * cu);
			const lz2 = (1 - cu) ** .7 * cl((k / N - .35) / .65);
			const f = k / N * 17 - t * 7;
			p.push([
				q[0] + 5.4 * lz2 * Math.sin(f),
				q[1] + 3.6 * lz2 * Math.cos(f),
				q[2]
			]);
		}
		const fora = p.filter((_, k) => k / N * cu > .42);
		if (!fecha) {
			co2.push(...corda$2(p, true));
			if (fora.length > 7) co4.push(...corda$2(fora, true, .2, false, 3));
		} else {
			const a = p.filter((_, k) => k / N < .735);
			const b = p.filter((_, k) => k / N > .845);
			co2.push(...corda$2(a, false));
			co4.push(...corda$2(a.filter((_, k) => k / N > .42), false, .2, false, 3));
			co3.push(...corda$2(b, true));
		}
	}
	return {
		g: [
			{
				i: bo,
				ferve: 3
			},
			{
				i: ca,
				ferve: 2
			},
			{
				i: co2,
				ferve: 3
			},
			{
				i: vz,
				ferve: 2
			},
			{
				i: te,
				ferve: 0
			},
			{ i: lz },
			{
				i: co4,
				ferve: 3
			},
			{
				i: [...el, ...visivel ? mo.r : []],
				ferve: 2
			},
			{
				i: co3,
				ferve: 3
			}
		],
		dia: .2,
		escuro: .12 * (1 - z)
	};
};
const FE15 = 1.45;
const VO15 = 2.12;
const AB15 = 4.15;
const CX15 = 80;
const casinha = () => {
	const A = [76.8, 14.2];
	const B = [79.6, 15.099999999999998];
	const C = [83.1, 14.099999999999998];
	const T = [80.3, 13.2];
	const d = 5.5;
	const f1 = [
		A,
		B,
		[B[0], B[1] + d + .3],
		[A[0] + .1, A[1] + d]
	];
	const f2 = [
		B,
		C,
		[C[0] - .1, C[1] + d],
		[B[0], B[1] + d + .3]
	];
	const f3 = [
		A,
		T,
		C,
		B
	];
	const o = [
		{
			f: f1,
			k: 0
		},
		{
			f: f1,
			k: .5,
			t: 0
		},
		{
			f: f2,
			k: 0
		},
		{
			f: f2,
			k: .16,
			t: 5
		},
		{
			f: f3,
			k: 0
		},
		{
			f: f3,
			k: .85,
			t: 1
		}
	];
	const em = (f, u, v) => [mix(mix(f[0][0], f[1][0], u), mix(f[3][0], f[2][0], u), v), mix(mix(f[0][1], f[1][1], u), mix(f[3][1], f[2][1], u), v)];
	for (const [u, v] of [[.28, .27], [.72, .73]]) o.push({
		f: roda(...em(f1, u, v), .36, 9, .48),
		k: 0
	});
	for (const [u, v] of [
		[.24, .22],
		[.5, .5],
		[.76, .78]
	]) {
		const p = em(f2, u, v);
		o.push({
			f: roda(p[0], p[1], .37, 9, .47),
			k: 0
		}, {
			p: roda(p[0], p[1], .37, 9, .47),
			fino: true,
			t: 1
		});
	}
	const u = em(f3, .5, .5);
	o.push({
		f: roda(u[0], u[1], .85, 12, .27),
		k: 0
	}, { p: [...f1, f1[0]] }, { p: [
		B,
		C,
		f2[2],
		f2[3]
	] }, { p: [
		A,
		T,
		C
	] });
	o.push({
		p: [
			[71, 21],
			[76, 20.2],
			[84, 20.2],
			[89, 21]
		],
		c: true,
		t: 5
	});
	return o;
};
const colher = (x, y, s, ang, c0, c1, fim = 5.4) => {
	const ovo = (k, dx = 0, dy = 0) => Array.from({ length: 29 }, (_, n) => {
		const a = n / 28 * TAU$3;
		const b = -Math.cos(a);
		return [x + dx + Math.sin(a) * .88 * s * k * (1 - .2 * b - .07 * b * b), y + dy + b * 1.12 * s * k + (b > 0 ? .12 * s * k * b ** 3 : 0)];
	});
	const cabo = (a, b) => {
		if (b <= a) return [];
		const w = (q) => (.085 + .055 * cl((q - fim + 1.1) / 1.1) + .05 * cl((1.6 - q) / .6)) * s;
		const c = [
			[x - w(a), y + a * s],
			[x + w(a), y + a * s],
			[x + w(b), y + b * s],
			[x, y + (b + .07) * s],
			[x - w(b), y + b * s]
		];
		return [{
			f: c.map(([p, q]) => [x + (p - x) * 2.4, q]),
			k: 0
		}, {
			f: c,
			k: 1,
			t: 3
		}];
	};
	const bo = ovo(1);
	const de1 = ovo(.76, 0, -.02 * s);
	return vira([
		...cabo(1.05, c0),
		...cabo(c1, fim),
		{
			f: ovo(1.13),
			k: 0
		},
		{
			f: bo,
			k: 1,
			t: 3
		},
		{
			f: de1,
			k: 0
		},
		{
			f: de1,
			k: .34,
			t: 5
		},
		{
			f: ovo(.5, .16 * s, .24 * s),
			k: .75,
			t: 1
		},
		{
			p: de1.slice(15, 28),
			c: true,
			apaga: true,
			e: .13 * s
		},
		{
			p: bo,
			e: .1 * s,
			t: 3
		}
	], ang, x, y);
};
const banquete = (t, so) => {
	const o = [];
	const P = (u, v) => {
		const k = 1 / (1 / mix(1, .24, u));
		const y = mix(61, 25.4, 1 - (k - .24) / .76 === 1 ? 1 : 1 - (k - .24) / .76);
		return [
			81.5 + v * 27 * k,
			y,
			k
		];
	};
	const G = [
		[
			.93,
			-1,
			POVO$1[1],
			0,
			0
		],
		[
			.93,
			1,
			POVO$1[2],
			2,
			1
		],
		[
			.8,
			-1,
			POVO$1[0],
			1,
			2
		],
		[
			.8,
			1,
			POVO$1[3],
			3,
			0
		],
		[
			.64,
			-1,
			VIZINHO,
			2.2,
			1
		],
		[
			.64,
			1,
			POVO$1[2],
			.6,
			2
		],
		[
			.44,
			-1,
			POVO$1[2],
			4,
			0
		],
		[
			.44,
			1,
			{
				...POVO$1[1],
				barba: false
			},
			5,
			1
		],
		[
			.17,
			1,
			POVO$1[0],
			1.4,
			2
		]
	];
	for (const [u, l, r, f, m] of G) {
		const [x, y, k] = P(u, l * 1.28);
		const h = 47 * k;
		const s = Math.sin(t * 2.6 + f);
		const bebe = m === 1 ? cl(Math.sin(t * 1.5 + f) * 2.4 - .7) : 0;
		const d = -l;
		const maos = [];
		const br = m === 2 ? [d * (62 + 12 * s), d * (118 + 22 * s)] : m === 1 ? [d * mix(36, 44, bebe), d * mix(84, 152, bebe)] : [d * (40 + 6 * s), d * (92 + 26 * Math.max(0, s))];
		{
			const bq = [
				[x - d * .13 * h, y + .05 * h],
				[x + d * .1 * h, y + .05 * h],
				[x + d * .1 * h, y + .1 * h],
				[x - d * .13 * h, y + .1 * h]
			];
			o.push({
				f: bq,
				k: 0
			}, {
				f: bq,
				k: .5
			}, { p: [...bq, bq[0]] }, {
				p: [[x, y + .1 * h], [x, y + .3 * h]],
				e: .03 * h
			});
		}
		o.push(...noQuadril(x, y + .02 * h, h, {
			le: [d * 78, d * 4],
			ld: [d * 70, d * -4],
			be: l < 0 ? [d * 26, d * 78] : br,
			bd: l < 0 ? br : [d * 26, d * 78],
			inc: d * (4 + 2 * s - 8 * bebe),
			cab: d * (3 * s - 12 * bebe)
		}, {
			...r,
			rosto: d,
			ri: m === 1 ? .3 : .5 + .5 * cl(s),
			vento: .6 * sopro$2(t, x)
		}, maos));
		if (m === 1) {
			const p = maos[l < 0 ? 1 : 0];
			if (p) o.push({
				f: [
					[p[0] - 1.6 * k, p[1] - 2.6 * k],
					[p[0] + 1.6 * k, p[1] - 2.6 * k],
					[p[0] + 1.2 * k, p[1] + 1 * k],
					[p[0] - 1.2 * k, p[1] + 1 * k]
				],
				k: 0
			}, {
				f: [
					[p[0] - 1.3 * k, p[1] - 2.3 * k],
					[p[0] + 1.3 * k, p[1] - 2.3 * k],
					[p[0] + 1 * k, p[1] + .8 * k],
					[p[0] - 1 * k, p[1] + .8 * k]
				],
				k: .95
			});
		}
	}
	const f = [
		P(0, -1),
		P(0, 1),
		P(1, 1),
		P(1, -1)
	].map(([a, b]) => [a, b]);
	o.push({
		f,
		k: 0
	}, {
		f,
		k: .5,
		t: 0
	}, {
		p: [
			f[1],
			f[2],
			f[3],
			f[0]
		],
		e: .8
	});
	for (const v of [-.9, .9]) o.push({
		p: Array.from({ length: 49 }, (_, k) => {
			const [a, b, c] = P(k / 48, v + (k % 2 ? .05 : -.05));
			return [a, b];
		}),
		apaga: true,
		fino: true
	});
	for (const [u, v, q] of [
		[
			.95,
			0,
			1
		],
		[
			.88,
			-.5,
			0
		],
		[
			.88,
			.5,
			0
		],
		[
			.78,
			.1,
			2
		],
		[
			.72,
			-.55,
			0
		],
		[
			.7,
			.55,
			0
		],
		[
			.58,
			0,
			1
		],
		[
			.53,
			-.56,
			0
		],
		[
			.5,
			.58,
			0
		],
		[
			.36,
			.1,
			2
		],
		[
			.3,
			.55,
			0
		],
		[
			.26,
			-.5,
			1
		],
		[
			.12,
			.35,
			3
		]
	]) {
		const [x, y, k] = P(u, v);
		if (q === 2) o.push(...jarro(x, y, 10 * k));
		else if (q === 1) o.push({
			f: roda(x, y - 1.2 * k, 5 * k, 14, 2.6 * k),
			k: 0
		}, {
			f: roda(x, y - 1.2 * k, 4.3 * k, 14, 2 * k),
			k: .9
		}, ...[
			-1,
			0,
			1
		].map((n) => ({
			p: [[x + (n * 1.8 - .6) * k, y - 2.4 * k], [x + (n * 1.8 + .6) * k, y - .2 * k]],
			apaga: true,
			e: .5 * k
		})));
		else {
			const b = [
				[x - 4 * k, y - 2.2 * k],
				[x + 4 * k, y - 2.2 * k],
				[x + 2.2 * k, y + 1 * k],
				[x - 2.2 * k, y + 1 * k]
			];
			o.push({
				f: roda(x, y + .6 * k, 4.6 * k, 12, 1.4 * k),
				k: 0
			}, {
				f: b,
				k: .95
			}, {
				f: roda(x, y - 2.2 * k, 4 * k, 14, 1.1 * k),
				k: 0
			}, {
				p: roda(x, y - 2.2 * k, 4 * k, 14, 1.1 * k),
				e: .5 * k + .1
			});
			if (k > .4) o.push({
				p: [
					0,
					1,
					2,
					3,
					4
				].map((n) => [x + Math.sin(n * 1.3 - t * 3 + u * 9) * .9 * k, y - (4 + n * 2.6) * k]),
				c: true,
				fino: true,
				t: 5
			});
		}
	}
	return o;
};
const panos = (t) => {
	const o = [];
	for (const [y0, y1, n, s] of [[
		-3,
		-5,
		13,
		3.4
	], [
		6,
		4.5,
		15,
		1.9
	]]) {
		const at = (u) => [mix(-6, 126, u), mix(y0, y1, u) + 28 * u * (1 - u) * (s / 3.4)];
		o.push({
			p: Array.from({ length: 13 }, (_, k) => at(k / 12)),
			c: true,
			t: s > 3 ? 1 : 5
		});
		for (let k = 0; k < n; k++) {
			const [x, y] = at((k + .5) / n);
			const b = .5 * Math.sin(t * 3.4 + k * 1.1) * s * .4;
			const f = [
				[x - .6 * s, y],
				[x + .6 * s, y],
				[x + b, y + 1.5 * s]
			];
			o.push({
				f,
				k: 0
			}, {
				f,
				k: k % 2 ? .75 : .35,
				t: s > 3 ? 1 : 5
			}, {
				p: [...f, f[0]],
				fino: true,
				t: s > 3 ? void 0 : 5
			});
		}
	}
	return o;
};
const naFesta = (t) => {
	const c = cidadeDia(t + 26, {
		p: [
			-1.6,
			3.1,
			4
		],
		yaw: -11.5,
		pitch: -3.2,
		f: 74
	}, {
		so: true,
		semMesa: true,
		semVaral: true,
		casa: casinha,
		ceu: ceuDia(t + 66, { sol: [
			104,
			1,
			3.2
		] })
	}).cena;
	const segue = t >= VO15;
	const alto = segue ? suave((t - VO15 + .12) / (.48 - .02)) * (1 - suave((t - AB15) / .6)) : 0;
	const RC = 11.4;
	const X = 34;
	const Y = 21 + .25 * Math.sin(t * 1.7);
	const TX = 71;
	const sai = suave((t - .3) / .5);
	const SC = 4;
	const kx = segue ? mix(76, CX15, alto) : 70 - 1.5 * sai;
	const ky = segue ? mix(44, 16.25, alto) + (alto > .98 ? .1 * Math.sin(t * 5) : 0) : 36.9 - 8 * sai + .5 * (1 - sai) * Math.sin(t * 14);
	const ag = segue ? mix(-10, 0, alto) : mix(-152, -118, sai);
	const ar = ag * Math.PI / 180;
	const RP = 3.2;
	const CB = 3.9;
	const mc = [kx - Math.sin(ar) * CB * SC, ky + Math.cos(ar) * CB * SC];
	const pu = segue ? [mc[0] + 1.8, mc[1] + 5] : [mc[0] + 3.6, mc[1] + 3.4];
	const mo = punho(pu, mc, RP, segue ? ag : ag + 180, -1);
	const om = [53.95, Y + 2.45 * RC];
	const co = segue ? [mix(83, 85, alto), mix(72, 58, alto)] : [mix(96, 95, sai), mix(56, 53, sai)];
	const pano = [tubo([
		[
			om[0] - 3,
			om[1] + 1,
			5.6
		],
		[
			mix(om[0], co[0], .4),
			mix(om[1], co[1], .4) + .5,
			4.5
		],
		[
			mix(om[0], co[0], .66),
			mix(om[1], co[1], .66) + .3,
			3.9
		]
	])];
	const pele = [tubo([
		[
			mix(om[0], co[0], .4),
			mix(om[1], co[1], .4),
			2.7
		],
		[
			mix(om[0], co[0], .78),
			mix(om[1], co[1], .78),
			2.6
		],
		[
			co[0],
			co[1],
			2.25
		],
		[
			mix(co[0], pu[0], .3),
			mix(co[1], pu[1], .3),
			2.35
		],
		[
			pu[0],
			pu[1],
			1.55
		]
	]), ...mo.f];
	const olha = de(t, .35, .95);
	const el = costas(X, Y, RC, {
		cab: segue ? 7 : mix(-9, 6, olha),
		cabelo: "curto",
		bordado: 1,
		vento: .14 + .07 * Math.sin(t * 1.8),
		t,
		faixa: true,
		pano,
		pele,
		cheio: .62
	});
	const bt = [
		[64.4, 37],
		[65.6, 41.1],
		[68.4, 43.5],
		[73.6, 43.5],
		[76.4, 41.1],
		[77.6, 37]
	];
	const meia = Array.from({ length: 13 }, (_, k) => {
		const a = k / 12 * Math.PI;
		return [TX + Math.cos(a) * 6.6, 37 + Math.sin(a) * 1.9];
	});
	const casco = [...meia, ...bt.slice(1, 5)];
	const pan = [
		{
			f: casco,
			k: 0
		},
		{
			f: casco,
			k: .85,
			t: 1
		},
		{
			p: meia,
			e: .7
		},
		{
			p: Array.from({ length: 13 }, (_, k) => [66.2 + k * .8, 40.9 + .7 * Math.sin(k / 12 * Math.PI) + (k % 2 ? .7 : -.5)]),
			apaga: true,
			e: .35
		},
		{
			p: bt,
			c: true,
			e: .6
		}
	];
	const tig = [
		{
			f: roda(TX, 37, 7.3, 26, 2.5),
			k: 0
		},
		{
			f: roda(TX, 37, 6.3, 26, 1.6),
			k: .24,
			t: 5
		},
		{
			p: roda(TX, 37, 6.6, 26, 1.9),
			e: .6
		},
		...[
			0,
			1,
			2
		].map((k) => ({
			p: [
				0,
				1,
				2,
				3,
				4,
				5
			].map((n) => [67 + k * 3.6 + Math.sin(n * 1.1 - t * 3 + k * 2) * (.4 + .2 * n), 34.5 - n * 2.2]),
			c: true,
			fino: true,
			t: 5
		})),
		...segue || sai > .35 ? pan : []
	];
	const frente = segue || sai > .35 ? [] : pan;
	if (!segue) for (const t0 of [.62, .95]) {
		const u = t - t0;
		const y = ky + 4 + 40 * u * u;
		if (u > 0 && y < 37.5) frente.push({
			f: [
				[kx - .3, y - 1.6],
				[kx + .75, y],
				[kx, y + .8],
				[kx - .75, y]
			],
			k: 1,
			t: 3
		});
	}
	c.g.push({
		i: panos(t),
		ferve: 2
	}, {
		i: banquete(t, "tudo"),
		ferve: 2
	}, {
		i: tig,
		ferve: 3
	}, {
		i: [...el, ...mo.r],
		ferve: 2
	}, {
		i: colher(kx, ky, SC, ag, CB - .98 * RP / SC, 4.636),
		ferve: 3
	}, {
		i: frente,
		ferve: 3
	});
	return c;
};
const umOlho15 = (t) => {
	const c = cidadeDia(t + 26, {
		p: [
			-1.5,
			2.2,
			9
		],
		yaw: -9,
		pitch: 5,
		f: 62
	}, {
		semMesa: true,
		semVaral: true,
		casa: () => [],
		ceu: [...nuvens(t + 20)]
	}).cena;
	for (const g of c.g) g.i = g.i.map((q) => q.t === void 0 || q.t < 4 ? {
		...q,
		t: 5
	} : q);
	const s = t - FE15;
	const fe = s > .26;
	const er = suave((s - .1) / .5);
	const SC = 2.7;
	const kx = mix(63, 56.6, er);
	const ky = mix(30, 13.7, er);
	const ag = mix(-22, -9, er);
	const ar = ag * Math.PI / 180;
	const CB = 4;
	const mc = [kx - Math.sin(ar) * CB * SC, ky + Math.cos(ar) * CB * SC];
	const RP = 2.7;
	const pu = [mc[0] + 4.2, mc[1] + 2.6];
	const mo = punho(pu, mc, RP, ag, -1);
	const co = [mix(84, 85, er), mix(47, 43, er)];
	const omb = [73.4, 23.5];
	const an15 = [
		tubo([
			[
				mix(omb[0], co[0], .66),
				mix(omb[1], co[1], .66),
				3.2
			],
			[
				mix(omb[0], co[0], .85),
				mix(omb[1], co[1], .85),
				3
			],
			[
				co[0],
				co[1],
				2.75
			]
		]),
		(d) => roda(co[0], co[1], 2.75 + d, 16),
		tubo([
			[
				co[0],
				co[1],
				2.75
			],
			[
				mix(co[0], pu[0], .3),
				mix(co[1], pu[1], .3),
				2.85
			],
			[
				mix(co[0], pu[0], .7),
				mix(co[1], pu[1], .7),
				2.1
			],
			[
				pu[0],
				pu[1],
				1.6
			]
		]),
		...mo.f
	];
	const antebraco = uniao(an15, {
		k: .88,
		e: .6,
		halo: .95
	});
	const la = [...figura(18, 78, 66, {
		...EM_PE,
		be: [-46, -100 - 10 * Math.sin(t * 6)],
		bd: [14, 6],
		inc: -4,
		cab: 4 * Math.sin(t * 5)
	}, {
		...POVO$1[2],
		rosto: -1,
		ri: .8,
		vento: sopro$2(t, 18)
	}), ...figura(109, 78, 68, {
		...EM_PE,
		bd: [40, 110 + 14 * Math.sin(t * 5)],
		be: [-14, -6],
		inc: 4,
		cab: -3 + 4 * Math.sin(t * 6)
	}, {
		...POVO$1[1],
		rosto: 1,
		ri: .7,
		vento: sopro$2(t, 100)
	})];
	const f = figura(60, 118, 122, {
		...EM_PE,
		bd: [14, 8],
		inc: 1.5,
		cab: 7 * de(s, .15, .4)
	}, {
		...HOMEM,
		rosto: 0,
		vento: sopro$2(t, 54),
		pegaE: [
			34,
			96,
			1
		],
		pegaD: [co[0] + .4, co[1] + 1.6],
		cotD: co,
		maoD: [],
		...fe ? { pisca1: 1 } : {}
	});
	c.g.push({
		i: panos(t),
		ferve: 2
	}, {
		i: la,
		ferve: 3
	}, {
		i: [
			...f,
			...antebraco,
			...mo.r
		],
		ferve: 2
	}, {
		i: colher(kx, ky, SC, ag, CB - .98 * RP / SC, 4.92),
		ferve: 3
	});
	return c;
};
const aColher = (t) => t >= FE15 && t < VO15 ? umOlho15(t) : naFesta(t);
const oPreto = (t) => {
	const u = suave(cl(t / 2.8));
	const K = [
		[
			0,
			[
				-1.6,
				3.1,
				4
			],
			[
				6,
				8,
				142
			]
		],
		[
			.28,
			[
				0,
				14,
				34
			],
			[
				14,
				14,
				142
			]
		],
		[
			.62,
			[
				10,
				60,
				92
			],
			[
				19,
				30,
				142
			]
		],
		[
			.86,
			[
				17,
				72,
				131
			],
			[
				19,
				41,
				142
			]
		],
		[
			1,
			[
				18.9,
				43.2,
				141.4
			],
			[
				19,
				41,
				142
			]
		]
	];
	let k = 1;
	while (k < K.length - 1 && u > K[k][0]) k++;
	const w = suave((u - K[k - 1][0]) / (K[k][0] - K[k - 1][0])) * .4 + .6 * cl((u - K[k - 1][0]) / (K[k][0] - K[k - 1][0]));
	const m = (a, b) => [
		mix(a[0], b[0], w),
		mix(a[1], b[1], w),
		mix(a[2], b[2], w)
	];
	const cam = mira(m(K[k - 1][1], K[k][1]), m(K[k - 1][2], K[k][2]), 62);
	const c = cidadeDia(t + 40, cam, {
		so: true,
		semMesa: true,
		semVaral: true,
		casa: (R) => [...covaPerto(R, 1), ...casaTomba(R, 0)],
		ceu: ceuDia(t + 70, { sol: [
			104,
			1,
			3.2
		] })
	}).cena;
	c.escuro = de(t, 2.7, 3.1);
	c.dia = (c.dia ?? 1) * (1 - de(t, 1.7, 2.8));
	return c;
};
// src/ui/conto/perguntar.ts
const NADA$1 = -9;
const meioTraco = (u) => Math.max(1, Math.round(u * .055));
const raioDe = (g, u, i) => Math.max(1, Math.round(u * (g.big.includes(i) ? .38 : g.s ? .2 : .27)));
const lados$2 = (g, u) => {
	let a = 1e9;
	let b = -1e9;
	const j = (x, r) => {
		a = Math.min(a, x - r);
		b = Math.max(b, x + r);
	};
	if (g.F) for (const l of [-1, 1]) j(l * Math.round(u * 1.65), meioTraco(u));
	for (const i of g.p) j((i % 3 - 1) * u, raioDe(g, u, i));
	for (const l of g.l) for (const i of l) j((i % 3 - 1) * u, meioTraco(u));
	return [a, b];
};
const disco = (put, x, y, r) => {
	for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (a * a + b * b <= r * r + r * .8) put(x + a, y + b);
};
const glifoG = (put, g, ox, oy, u, m = 0) => {
	const w = meioTraco(u) + m;
	const linha = (x0, y0, x1, y1) => {
		const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
		for (let k = 0; k <= n; k++) {
			const x = Math.round(x0 + (x1 - x0) * k / n);
			const y = Math.round(y0 + (y1 - y0) * k / n);
			for (let b = -w; b <= w; b++) for (let a = -w; a <= w; a++) put(x + a, y + b);
		}
	};
	const cel = (i) => [ox + (i % 3 - 1) * u, oy + (Math.floor(i / 3) - 1) * u];
	const h = Math.round(u * 1.65);
	const [L, R, T, B] = [
		ox - h,
		ox + h,
		oy - h,
		oy + h
	];
	const F = g.F ?? "";
	if ("full N R L".split(" ").includes(F)) linha(L, T, R, T);
	if ("full U R L".split(" ").includes(F)) linha(L, B, R, B);
	if ("full U N R V".split(" ").includes(F)) linha(L, T, L, B);
	if ("full U N L V".split(" ").includes(F)) linha(R, T, R, B);
	for (const [a, b] of g.l) linha(...cel(a), ...cel(b));
	for (const i of g.p) disco(put, ...cel(i), raioDe(g, u, i) + m);
};
const defs = (ws) => ws.flatMap((w) => glyphsOf(w).map((g, j) => ({
	g,
	j
})));
const onde = (ws, u) => {
	const x = [];
	let w = 0;
	defs(ws).forEach(({ g, j }, i, t) => {
		if (i) w += u * (j ? .75 : 1.7);
		const [a, b] = i === t.length - 1 ? [-1.27 * u, 1.27 * u] : lados$2(g, 1e3).map((v) => v / 1e3 * u);
		x.push(w - a);
		w += b - a;
	});
	return {
		x,
		w
	};
};
const frase = (f) => {
	let D = null;
	return (X, Y, Q) => {
		if (!D) {
			const { bx, by, sc, W, H } = Q;
			D = new Int8Array(W * H).fill(NADA$1);
			const M = D;
			const u = 2 * Math.round(f.u * sc / 2);
			const ox = onde(f.ws, f.u).x.map((v) => Math.round(bx + (f.x + v) * sc) + Math.round((f.dx ?? 0) * sc));
			const oy = Math.round(by + f.y * sc);
			const d0 = Math.round((f.dx ?? 0) * sc);
			const gs = defs(f.ws).map(({ g }, n) => {
				const s = f.sem?.[n];
				return s ? {
					...g,
					p: g.p.filter((i) => !s.includes(i)),
					big: g.big.filter((i) => !s.includes(i))
				} : g;
			});
			const vale = (n) => !f.so || n >= f.so[0] && n <= f.so[1];
			const em = (c) => (x, y) => {
				if (x >= 0 && y >= 0 && x < W && y < H) {
					const v = c(x, y);
					if (v !== NADA$1) M[y * W + x] = v;
				}
			};
			const esc = em(() => -2);
			const giz = em((x, y) => {
				const h = hash((x - d0) * 7 + 5, y * 13 + 3);
				return h < .03 ? 5 : h < .24 ? 1 : h < .5 ? 2 : 3;
			});
			const m = Math.max(1, Math.round(u * .045));
			gs.forEach((g, n) => vale(n) && glifoG(esc, g, ox[n], oy, u, m));
			gs.forEach((g, n) => vale(n) && glifoG(giz, g, ox[n], oy, u));
			for (const [k, ps] of Object.entries(f.soltos ?? {})) for (const p of ps) {
				const r = Math.max(1, Math.round(u * (p.grande ? .38 : .27)));
				const cx = ox[+k];
				const px = Math.round(cx + p.a * u);
				const py = Math.round(oy + p.b * u);
				if (p.rasto && p.rasto[2] > 0) {
					const [ra, rb, rk] = p.rasto;
					const n = Math.max(1, Math.round(Math.hypot(p.a - ra, p.b - rb) * u));
					const po = em((x, y) => hash((x - d0) * 3 + 1, y * 5 + 7) < .4 * rk ? 1 : NADA$1);
					const v = /* @__PURE__ */ new Set();
					for (let q = 0; q <= n; q++) disco((x, y) => {
						const c = y * W + x;
						if (!v.has(c)) {
							v.add(c);
							po(x, y);
						}
					}, Math.round(mix(cx + ra * u, px, q / n)), Math.round(mix(oy + rb * u, py, q / n)), Math.round(r * mix(.9, .6, q / n)));
				}
				disco(esc, px, py, r + m);
				disco(giz, px, py, r);
			}
		}
		return D[Y * Q.W + X];
	};
};
const muro$1 = (o) => {
	const { x0, x1, y0, y1 } = o;
	const i = [];
	const q = rnd(o.sd * 97 + 11);
	const f = [
		[x0, y0],
		...o.quebra ?? [[x1, y0], [x1, y1]],
		[x0, y1]
	];
	i.push({
		f,
		k: 0
	}, {
		f,
		k: .96,
		t: 5
	});
	const H = y1 - y0;
	for (const [a, b, k] of [
		[
			0,
			.2,
			.2
		],
		[
			0,
			.4,
			.17
		],
		[
			0,
			.62,
			.14
		],
		[
			0,
			.84,
			.1
		]
	]) i.push({
		f: [
			[x0, y0 + a * H],
			[x1, y0 + a * H],
			[x1, y0 + b * H],
			[x0, y0 + b * H]
		].map(([x, y], n) => [x, y + (n > 1 ? 2 * Math.sin(x * .1 + b * 9) : 0)]),
		k,
		t: 0,
		v: true
	});
	for (let k = 0; k < Math.round((x1 - x0) / 11); k++) {
		const x = mix(x0, x1, q());
		const y = mix(y0 + 4, y1 - 5, q());
		const w = 6 + 11 * q();
		const h = 2 + 3.4 * q();
		const p = Array.from({ length: 15 }, (_, n) => {
			const a = n / 14 * 6.2832;
			const r = 1 + .2 * Math.sin(a * 3 + k);
			return [x + Math.cos(a) * w * r, y + Math.sin(a) * h * r];
		});
		i.push({
			f: p,
			k: .07 + .09 * q(),
			t: k % 3 ? 0 : 4,
			v: true
		});
	}
	for (const [x, y, w, h] of o.apagadas ?? []) for (let k = 0; k < 9; k++) {
		const a = x + (q() - .5) * w;
		const b = y + (q() - .5) * h;
		const l = 3 + 5 * q();
		i.push({
			f: [
				[a - l, b + 1.4],
				[a - l * .7, b - .5],
				[a + l * .8, b - 1.5],
				[a + l, b],
				[a + l * .4, b + 1.3]
			],
			k: .12 + .12 * q(),
			t: 1,
			v: true
		});
	}
	for (let k = 0; k < Math.round((x1 - x0) / 17); k++) {
		let x = mix(x0 + 4, x1 - 4, (k + q()) / Math.round((x1 - x0) / 17));
		let y = q() < .55 ? y0 + 3 : y1 - 2;
		const d = y < (y0 + y1) / 2 ? 1 : -1;
		const antes = i.length;
		const p = [[x, y]];
		const n = 3 + Math.floor(q() * 4);
		for (let m = 0; m < n; m++) {
			x += (q() - .45) * 2.6;
			y += d * (.9 + 1.6 * q());
			p.push([x, y]);
		}
		i.push({
			p,
			apaga: true,
			fino: true
		});
		if (q() < .6) {
			const c = p[Math.floor(n / 2)];
			i.push({
				p: [c, [c[0] + 2.2 * (q() - .5) * 2, c[1] + d * 1.6]],
				apaga: true,
				fino: true
			});
		}
		if (o.limpo && d > 0 && p[0][0] > o.limpo[0] && p[0][0] < o.limpo[1]) i.length = antes;
	}
	for (const [x, y, r] of o.falhas ?? []) {
		const T = 1.75;
		const n = Math.max(2, Math.round(2 * r / T));
		const fi = Array.from({ length: n }, (_, k) => {
			const m = Math.sqrt(Math.max(.12, 1 - ((k + .5) / n * 2 - 1) ** 2)) * r * 1.5;
			const s = Math.round(x * 3 + y * 7);
			return [x - m * (.6 + .6 * hash(k, s)), x + m * (.6 + .6 * hash(k + 9, s))];
		});
		const ya = y - n * T / 2;
		const p = [...fi.flatMap(([a], k) => [[a + .3, ya + k * T], [a, ya + k * T + T * .7]]), ...fi.map(([, b], k) => [b, k]).reverse().flatMap(([b, k]) => [[b - .2, ya + (k + 1) * T], [b, ya + (k + .3) * T]])];
		i.push({
			f: p,
			k: 0
		});
		fi.forEach(([a, b], k) => {
			for (let c = a + (k % 2 ? .2 : -1.3); c < b; c += 3) {
				const c0 = Math.max(a + .15, c);
				const c1 = Math.min(b - .15, c + 2.7);
				if (c1 - c0 > .5) i.push({
					f: [
						[c0, ya + k * T + .2],
						[c1, ya + k * T + .2],
						[c1, ya + (k + 1) * T - .2],
						[c0, ya + (k + 1) * T - .2]
					],
					k: .3 + .28 * hash(k * 5 + Math.round(c * 2), 3),
					t: 5
				});
			}
		});
		i.push({
			p: p.slice(n * 2),
			fino: true,
			t: 1
		}, {
			p: [p[p.length - 1], ...p.slice(0, 2)],
			fino: true,
			t: 1
		});
	}
	if (o.dentes) {
		const n = Math.round((x1 - x0) / 1.7);
		i.push({
			p: Array.from({ length: n + 1 }, (_, k) => [x0 + k * (x1 - x0) / n, y0 + (k % 2 ? 2.1 : 3.5)]),
			apaga: true,
			e: .42
		}, {
			p: [[x0, y0 + 4.6], [x1, y0 + 4.6]],
			apaga: true,
			fino: true
		});
	}
	return i;
};
const capa = (x0, x1, y, h, sd) => {
	const i = [];
	const q = rnd(sd * 31 + 5);
	for (let x = x0; x < x1;) {
		const w = Math.min(x1 - x, 6 + 5 * q());
		const a = .5 * (q() - .5);
		const p = [
			[x + .2, y - h + a],
			[x + w * .5, y - h - .3 + a],
			[x + w - .2, y - h + a * .4],
			[x + w - .1, y],
			[x + .1, y]
		];
		i.push({
			f: p,
			k: 0
		}, {
			f: p,
			k: .6 + .2 * q(),
			t: 0
		}, {
			p: [...p, p[0]],
			e: .42,
			t: 1
		});
		if (q() < .5) i.push({
			p: [
				[x + w * .3, y - h * .7],
				[x + w * .4, y - h * .3],
				[x + w * .36, y]
			],
			apaga: true,
			fino: true
		});
		x += w;
	}
	i.push({
		f: [
			[x0, y],
			[x1, y],
			[x1, y + 1.2],
			[x0, y + 1.2]
		],
		k: .6,
		x: true
	});
	return i;
};
const poDeGiz = (x, y, t, o) => {
	const i = [];
	if (t < 0) return i;
	for (let k = 0; k < o.n; k++) {
		const s = t - .5 * hash(k, o.sd) ** 2;
		if (s < 0) continue;
		const px = x + (hash(k, o.sd + 1) - .5) * 2 * o.w + (hash(k, o.sd + 2) - .5) * 3.2 * Math.min(1, s) + .35 * Math.sin(s * 5 + k);
		const py = y + (hash(k, o.sd + 3) - .3) * o.w + 2 * s + .5 * (o.g ?? 26) * (.5 + .7 * hash(k, o.sd + 4)) * s * s;
		const fim = o.ate(px);
		const r = .15 + .24 * hash(k, o.sd + 5) ** 2;
		if (py < fim) i.push(k % 4 === 0 ? {
			p: [[px, py - .9 - .5 * s], [px, py]],
			fino: true,
			t: 3
		} : {
			dot: [
				px,
				py,
				r
			],
			t: k % 3 ? 3 : 1
		});
		else if (hash(k, o.sd + 6) < .55) i.push({
			dot: [
				px,
				fim - .12,
				r * .9
			],
			t: k % 3 ? 3 : 1
		});
	}
	return i;
};
const baque = (x, y, t, r, k = 1) => {
	if (t < 0 || t > .7) return [];
	const u = t / .7;
	return Array.from({ length: 13 }, (_, n) => {
		const a = n / 13 * 6.2832 + .2;
		const d = r * (1.15 + 1.1 * (1 - (1 - u) ** 3));
		return {
			f: roda(x + Math.cos(a) * d, y + Math.sin(a) * d * .8 + 2.4 * u * u, r * (.26 + .42 * u), 8, r * (.22 + .34 * u)),
			k: .6 * k * (1 - u),
			t: 2,
			v: true
		};
	});
};
const T9$1 = {
	treme: .55,
	solta: 1.42,
	para: 1.8,
	corre: 2.45,
	chega: 3.5,
	junta: 4.2
};
const U9 = 7.3;
const Y9 = 24;
const PE9 = 47.5;
const P9 = onde(HISTORIA4_PAREDE.voce, U9);
const DX9 = [47 - P9.x[0], 74 - P9.x[P9.x.length - 1]];
const chao9 = (dx) => {
	const o = [];
	const f = [
		[-8, PE9],
		[128, PE9],
		[128, 64],
		[-8, 64]
	];
	o.push({
		f,
		k: 0
	}, {
		f,
		k: .2,
		t: 5
	});
	for (let k = -12; k < 26; k++) {
		const x = k * 13 + dx;
		o.push({
			p: [[x, PE9], [60 + (x - 60) * 1.5, 64]],
			fino: true,
			t: 5
		});
	}
	for (const y of [
		49.6,
		53,
		58
	]) o.push({
		p: [[-8, y], [128, y]],
		fino: true,
		t: 5
	});
	const q = rnd(909);
	for (let k = 0; k < 60; k++) {
		const x = -20 + q() * 290 + dx;
		const u = q();
		const y = 48.5 + 13 * u;
		if (x > -8 && x < 128) o.push({
			p: [[x, y], [x + .8 + 2 * u, y + .1]],
			fino: true,
			t: k % 3 ? 4 : 5
		});
	}
	o.push({
		f: [
			[-8, PE9],
			[128, PE9],
			[128, 49.2],
			[-8, 49.2]
		],
		k: .75,
		x: true
	});
	for (let k = 0; k < 34; k++) {
		const x = -20 + hash(k, 3) * 290 + dx;
		if (x < -8 || x > 128) continue;
		if (k % 3) for (const l of [
			-1,
			-.3,
			.5
		]) o.push({
			p: [[x, 47.9], [x + l * 1.1, 46.4 - 1.6 * hash(k, l * 10 + 20)]],
			fino: true,
			t: 1
		});
		else {
			const s = .5 + .8 * hash(k, 5);
			const c = [
				[x - s, 48.9],
				[x - .5 * s, 48.2],
				[x + .7 * s, 48.3],
				[x + s, 48.9]
			];
			o.push({
				f: c,
				k: 0
			}, {
				f: c,
				k: .85,
				t: 1
			});
		}
	}
	return o;
};
const atras9 = (dx) => {
	const o = [];
	const q = rnd(414);
	for (let x = -20; x < 190;) {
		const w = 11 + 12 * q();
		const h = 2.4 + 4.6 * q();
		const a = x + dx * .5;
		const f = [
			[a, 6],
			[a, 3.4 - h],
			[a + w, 3.4 - h],
			[a + w, 6]
		];
		if (a < 130 && a + w > -10) {
			o.push({
				f,
				k: 0
			}, {
				f,
				k: .14,
				t: 4
			}, {
				p: f,
				fino: true,
				t: 5
			}, {
				p: Array.from({ length: Math.round(w) + 1 }, (_, k) => [a + k * w / Math.round(w), 3.4 - h + (k % 2 ? .7 : 1.5)]),
				fino: true,
				t: 5
			});
			if (q() < .6) {
				const j = a + w * (.3 + .4 * q());
				const z = [
					[j, 4.7 - h + 1],
					[j + 1.7, 4.7 - h + 1],
					[j + 1.7, 7.4 - h],
					[j, 7.4 - h]
				];
				o.push({
					p: [...z, z[0]],
					fino: true,
					t: 5
				});
			}
		}
		x += w + (q() < .4 ? 5 * q() : 0);
	}
	return o;
};
const oPontoDesce = (t) => {
	const dx = mix(DX9[0], DX9[1], suave((t - T9$1.corre) / (T9$1.chega - T9$1.corre)));
	const g = [{
		i: [...ceu(t, {
			ate: 6,
			esc: 1.2,
			anda: .3
		}), ...nuvens(t + 71)],
		ferve: 3
	}, {
		i: atras9(dx),
		ferve: 0
	}];
	const pa = muro$1({
		x0: -34 + dx,
		x1: P9.w + 60 + dx,
		y0: 3,
		y1: PE9,
		sd: 9,
		dentes: true,
		falhas: [
			[
				-14 + dx,
				43.6,
				4.4
			],
			[
				-22 + dx,
				13,
				2.4
			],
			[
				P9.x[1] + dx - 14,
				45.3,
				2.4
			],
			[
				P9.x[2] + dx + 7,
				44.6,
				3
			],
			[
				P9.x[4] + dx + 27,
				43,
				5
			],
			[
				P9.x[4] + dx + 33,
				12.4,
				3
			]
		],
		apagadas: [
			[
				P9.x[0] + dx,
				39.5,
				30,
				3
			],
			[
				P9.x[2] + dx,
				40.5,
				34,
				4
			],
			[
				P9.x[4] + dx + 20,
				26,
				14,
				9
			]
		]
	});
	g.push({
		i: pa,
		ferve: 0
	}, {
		i: capa(-34 + dx, P9.w + 60 + dx, 3, 2.7, 9),
		ferve: 0
	}, {
		i: chao9(dx),
		ferve: 0
	});
	const tr = de(t, T9$1.treme, T9$1.solta) * (t < T9$1.solta ? 1 : 0);
	const u = cl((t - T9$1.solta) / (T9$1.para - T9$1.solta));
	const bt = t - T9$1.para;
	const cai = u ** 2.1 - (bt > 0 ? .07 * Math.exp(-bt * 9) * Math.abs(Math.sin(bt * 19)) : 0);
	const p0 = {
		a: .05 * tr * Math.sin(t * 43),
		b: -1 + cai + .03 * tr * Math.sin(t * 57),
		rasto: [
			0,
			-1,
			de(t, T9$1.solta, T9$1.para) * (1 - .35 * de(t, 2, 5))
		]
	};
	const ju = cl((t - T9$1.junta + .42) / .42) ** 1.8;
	const t2 = de(t, T9$1.chega - .1, T9$1.junta - .42) * (ju > 0 ? 0 : 1);
	const m = P9.x.length - 1;
	const nJ = 1 - ju;
	const mk = (l) => ({
		a: l * nJ + .04 * t2 * Math.sin(t * 47 + l),
		b: -1 + .03 * t2 * Math.sin(t * 53 + l * 2),
		grande: true,
		rasto: [
			l,
			-1,
			de(t, T9$1.junta - .42, T9$1.junta)
		]
	});
	g.push({
		i: [],
		pix: frase({
			ws: HISTORIA4_PAREDE.voce,
			x: 0,
			y: Y9,
			u: U9,
			dx,
			sem: {
				0: [4],
				[m]: [1]
			},
			soltos: {
				0: [p0],
				[m]: [mk(-1), mk(1)]
			}
		})
	});
	const X0 = P9.x[0] + dx;
	const XM = P9.x[m] + dx;
	const chao = (x) => 48.2 + 1.1 * hash(Math.round(x * 7), 3);
	g.push({ i: [
		...poDeGiz(X0, 18.7, t - T9$1.treme - .35, {
			n: 12,
			w: 1.6,
			ate: chao,
			sd: 4
		}),
		...poDeGiz(X0, 25.5, bt, {
			n: 60,
			w: 2.6,
			ate: chao,
			sd: 21
		}),
		...baque(X0, Y9, bt, 2.4),
		...poDeGiz(XM, 18.7, t - T9$1.junta, {
			n: 26,
			w: 2.6,
			ate: chao,
			sd: 57
		}),
		...baque(XM, 16.7, t - T9$1.junta, 2.6, .6)
	] });
	const sa = bt > 0 && bt < .35 ? .42 * Math.exp(-bt * 11) * Math.sin(bt * 75) : 0;
	if (sa) for (const x of g.slice(1)) x.dy = sa;
	return { g };
};
// src/ui/conto/perguntar2.ts
const T5$1 = {
	tapa: .55,
	sobe: 1,
	alto: 1.8,
	para: 1.95,
	desce: 4.6,
	toque: 5.2,
	ouvido1: 5.45,
	ouvido2: 5.95
};
const pes$1 = (y, h, kid, cab = 1) => y + (kid ? .7496 : .796 + .034) * h + (kid ? .092 : .073) * cab * 1.95 * h;
const naBoca = (x, y, h) => ({ pegaD: [
	x + .012 * h,
	y + .158 * h,
	1
] });
const noPeito = (x, y, h) => ({ pegaE: [
	x + .02 * h,
	y + .31 * h,
	-1
] });
const maosJuntas = (x, y, h) => ({
	pegaE: [
		x - .012 * h,
		y + .425 * h,
		-1
	],
	pegaD: [
		x + .02 * h,
		y + .41 * h,
		1
	]
});
const FRENTE$1 = [
	{
		x: 1,
		y: 18,
		h: 82,
		r: {
			...FILA$1[7],
			listras: 3
		},
		cab: 7,
		a: .1,
		p: { inc: 2 },
		pega: noPeito
	},
	{
		x: 23,
		y: 9.6,
		h: 96,
		r: {
			...FILA$1[3],
			cheio: .42
		},
		cab: 2,
		a: .02,
		p: { inc: -1 }
	},
	{
		x: 95,
		y: 11.4,
		h: 92,
		r: {
			...FILA$1[6],
			cheio: .36
		},
		cab: -4,
		a: .07,
		p: { inc: 1.5 },
		pega: maosJuntas
	},
	{
		x: 116.5,
		y: 17,
		h: 84,
		r: {
			...FILA$1[2],
			cheio: .5
		},
		cab: -8,
		a: .13,
		p: { inc: -2 },
		pega: naBoca,
		ar: .35
	}
];
const ATRAS = [
	{
		x: 11,
		y: 10.4,
		h: 63,
		r: FILA$1[1],
		a: .05,
		ar: .3
	},
	{
		x: 36.5,
		y: 13,
		h: 59,
		r: FILA$1[5],
		a: .12
	},
	{
		x: 78.5,
		y: 11,
		h: 63,
		r: {
			...FILA$1[1],
			barba: true,
			listras: 2,
			cheio: .3,
			saia: .36
		},
		a: .03
	},
	{
		x: 107,
		y: 9.4,
		h: 63,
		r: FILA$1[5],
		a: .09,
		ar: .4
	},
	{
		x: -9,
		y: 11,
		h: 60,
		r: FILA$1[6],
		a: .1
	},
	{
		x: 129,
		y: 10,
		h: 62,
		r: FILA$1[7],
		a: .1
	}
];
const ateY = (i, y) => i.flatMap((q) => {
	const p = "f" in q ? q.f : "p" in q ? q.p : null;
	if (!p) return [q];
	if (p.every((a) => a[1] >= y)) return [];
	if (!p.some((a) => a[1] > y)) return [q];
	const m = p.map((a) => a[1] > y ? [
		a[0],
		y,
		...a.slice(2)
	] : a);
	return ["f" in q ? {
		...q,
		f: m
	} : {
		...q,
		p: m
	}];
});
const ALTURA5 = (n) => 1 + .1 * (hash(n, 71) - .5);
const LONGE = (() => {
	const o = [];
	const RS = [
		FILA$1[1],
		FILA$1[7],
		FILA$1[6],
		FILA$1[5],
		FILA$1[2],
		FILA$1[3],
		FILA$1[8]
	];
	for (const [n, y, h, x0, dx, sd] of [
		[
			13,
			8.6,
			18,
			0,
			10,
			3
		],
		[
			13,
			8.2,
			27,
			4,
			9.6,
			2
		],
		[
			11,
			8.6,
			39,
			1,
			12,
			1
		]
	]) for (let k = 0; k < n; k++) {
		const m = sd * 40 + k;
		const hh = h * ALTURA5(m);
		o.push({
			x: x0 + k * dx + (hash(k, sd) - .5) * dx * .5,
			y: y - (hh - h) * .9 + (hash(k, sd + 5) - .5) * .9,
			h: hh,
			r: RS[(k * 3 + sd) % RS.length],
			a: .02 + .16 * hash(m, 9),
			t: sd === 1 ? 5 : sd === 2 ? 5 : 4
		});
	}
	return o;
})();
const aEsperaDoBarulho = (t) => {
	const T = t < T5$1.para ? t : T5$1.para + Math.max(0, t - T5$1.desce);
	const h0 = HORA.t - t;
	HORA.t = h0 + T;
	const preso = de(t, T5$1.sobe + .2, T5$1.alto) * (1 - de(t, T5$1.desce, T5$1.desce + .7));
	const seguro = t >= T5$1.para && t < T5$1.desce;
	const cidade = congela("4-5a", () => {
		const g = cidade3d(210, {
			p: [
				-.6,
				2.5,
				-3
			],
			yaw: 0,
			pitch: -14,
			f: 62
		}, -99, {
			so: true,
			casa: () => [],
			semFumaca: true
		}).cena.g.slice(1);
		for (const x of g) x.i = ateY(x.i, 17);
		return g;
	});
	const olhar = (a) => mix(-.5, 1, suave((t - T5$1.sobe - a) / (T5$1.alto - T5$1.sobe - .13))) - 1.75 * suave((t - T5$1.desce - a * 1.6) / .62);
	const alguem = (q, n) => {
		const s = olhar(q.a ?? 0);
		const up = (s + .5) / 1.5;
		const y = q.y - .007 * q.h * cl(up) - .006 * q.h * preso;
		const kid = !!q.r.crianca;
		const p = {
			...EM_PE,
			be: [-13, -5],
			bd: [13, 5],
			...q.p,
			inc: (q.p?.inc ?? 0) - .4 * preso,
			cab: (q.cab ?? 0) * (1 - .5 * preso) + (hash(n, 12) - .5) * 5
		};
		const f = figura(q.x, pes$1(y, q.h, kid), q.h, p, {
			...q.r,
			rosto: 0,
			sobe: s,
			serio: true,
			semPiscar: preso > .02,
			pasmo: q.ar && preso > .4 ? q.ar : 0,
			vento: .35 * sopro$2(T, q.x),
			...q.pega?.(q.x, y, q.h, t) ?? {}
		});
		return q.t === void 0 ? f : noTom(f, q.t);
	};
	const naHora = (f) => () => {
		const a = HORA.t;
		HORA.t = h0 + T;
		const r = f();
		HORA.t = a;
		return r;
	};
	const fv = 3;
	const longe = naHora(() => [{
		i: ateY(LONGE.slice(0, 13).flatMap(alguem), 16),
		ferve: fv
	}, {
		i: ateY(LONGE.slice(13, 26).flatMap((q, n) => alguem(q, n + 20)), 19),
		ferve: fv
	}]);
	const meio = naHora(() => {
		const pe = .9 * Math.max(0, Math.sin(T * 2.3)) + .6 * Math.sin(T * 5.1) * .3;
		return [
			{
				i: ateY(LONGE.slice(26).filter((q) => Math.abs(q.x - 62) > 6).flatMap((q, n) => alguem(q, n + 40)), 28),
				ferve: fv
			},
			{
				i: ateY(noTom(figura(62 + .8 * Math.sin(T * 1.7), pes$1(8.8 - pe, 41, false), 41, {
					...EM_PE,
					inc: 3 * Math.sin(T * 1.7),
					cab: 9 * Math.sin(T * 1.3)
				}, {
					...DA_MANTA,
					rosto: 0,
					sobe: .15
				}), 0), 40),
				ferve: fv
			},
			{
				i: noTom(ATRAS.flatMap((q, n) => alguem(q, n + 60)), -1),
				ferve: fv
			}
		];
	});
	const frente = () => [{
		i: noTom(FRENTE$1.flatMap((q, n) => alguem(q, n + 80)), 1),
		ferve: fv
	}, {
		i: noTom(alguem({
			x: 53,
			y: 13,
			h: 90,
			r: {
				...DA_TRANCA,
				trancaAtras: true
			},
			cab: 3,
			a: .05
		}, 90), 1),
		ferve: fv
	}];
	const noCeu = () => [{ i: [...ceu(T, {
		ate: 60,
		esc: 1.2,
		anda: .3
	}), ...nuvens(T + 60)] }, {
		i: [],
		pix: cidade
	}];
	const todos = () => seguro ? [
		...noCeu(),
		...longe(),
		...meio(),
		...frente()
	] : [
		...noCeu(),
		{
			i: [],
			pix: camada("4-5l", Math.floor(t * 6 + 1e-6), longe)
		},
		{
			i: [],
			pix: camada("4-5m", Math.floor(t * 6 + .5 + 1e-6), meio)
		},
		...frente()
	];
	const g = seguro ? [{
		i: [],
		pix: congela("4-5b", todos)
	}] : todos();
	const hc = 63;
	const xc = 65.5;
	const cz = 1.12;
	const HR = .092 * hc * cz;
	const enc = de(t, T5$1.tapa - .35, T5$1.tapa);
	const s1 = de(t, T5$1.ouvido1, T5$1.ouvido1 + .34);
	const s2 = de(t, T5$1.ouvido2, T5$1.ouvido2 + .36);
	const yc = 32 + .9 * (enc * (1 - .6 * s1 - .4 * s2)) - .3 * preso + .12 * Math.sin(t * 27) * enc * (1 - s1) * (seguro ? 1 : .4);
	const gy = pes$1(yc, hc, true, cz);
	const hy = yc + 1.05 * HR;
	const cabC = 4 * s1 * (1 - s2) - 3 * s2;
	const omb = gy - .724 * hc;
	const vai = (l, s) => {
		const mao = [
			[xc + l * .2 * hc, omb + .31 * hc],
			[xc + l * 1.13 * HR, hy + .56 * HR],
			[xc + l * .17 * hc, omb + .045 * hc]
		];
		const cot = [
			[xc + l * .16 * hc, omb + .15 * hc],
			[xc + l * .185 * hc, omb + .09 * hc],
			[xc + l * .17 * hc, omb + .165 * hc]
		];
		const em = (p) => p[1].map((v, k) => mix(mix(p[0][k], v, enc), p[2][k], s));
		return [em(mao), em(cot)];
	};
	const [oE, cE] = vai(-1, s1);
	const [oD, cD] = vai(1, s2);
	const abre = de(t, T5$1.toque + .02, T5$1.toque + .14);
	const cr = figura(xc, gy, hc, {
		...EM_PE,
		inc: .8 * Math.sin(t * 2) * (1 - enc),
		cab: cabC
	}, {
		...A_CRIANCA,
		cotovelo: true,
		cabeca: cz,
		rosto: 0,
		sobe: mix(-.25, .45, de(t, T5$1.toque, T5$1.toque + .5)),
		serio: true,
		chora: enc > .5 && abre < .5 ? 1 : 0,
		vento: .3 * sopro$2(T, xc),
		pegaE: oE,
		cotE: cE,
		pegaD: oD,
		cotD: cD
	});
	g.push({
		i: cr,
		ferve: 3
	});
	HORA.t = h0 + t;
	return { g };
};
// src/ui/conto/perguntar3.ts
const T12J = {
	pega: .35,
	empurra: .8,
	chega: 2.2,
	tira: 2.3,
	espera: 2.85,
	desce: 4.6,
	dado: 5.2,
	ombro: 5.8,
	viu: 6.62
};
const V12 = junta$1(gx(33), gy(-27));
const S12 = 4.2;
const X0 = -8.6;
const Z0 = -3.1;
const FIM = 7;
const mesaDe = (S, O) => {
	const at = (x, y, z) => {
		const q = vez(V12, [
			x,
			y - 1,
			z
		]);
		const f = 1 / (1 - q[2] * .012);
		return [O[0] + q[0] * S * f, O[1] - q[1] * S * f];
	};
	const BE = [at(X0, 0, Z0), at(26, 0, Z0)];
	const beira = (x) => mix(BE[0][1], BE[1][1], (x - BE[0][0]) / (BE[1][0] - BE[0][0]));
	const laje = (dx, sombra = true) => {
		const m = [];
		const top = [
			at(X0, 0, Z0),
			at(26, 0, Z0),
			at(26, 0, 10),
			at(X0, 0, 10)
		];
		const esp = [
			at(X0, 0, Z0),
			at(X0, 0, 10),
			at(X0, -1.7, 10),
			at(X0, -1.7, Z0)
		];
		const pe = [
			at(-7.699999999999999, -1.7, -1.7000000000000002),
			at(-7.699999999999999, -1.7, 10),
			at(-7.699999999999999, -9, 10),
			at(-7.699999999999999, -9, -1.7000000000000002)
		];
		m.push({
			f: pe,
			k: 0
		}, {
			f: pe,
			k: .1,
			t: 5
		}, {
			p: [
				pe[1],
				pe[0],
				pe[3]
			],
			e: .5,
			t: 5
		}, {
			f: esp,
			k: 0
		}, {
			f: esp,
			k: .2,
			t: 5
		}, {
			p: [esp[1], esp[2]],
			t: 5
		}, {
			p: [at(X0, -1.7, 10), at(X0, -1.7, Z0)],
			e: .5,
			t: 1
		}, {
			f: top,
			k: 0
		}, {
			f: top,
			k: .36,
			t: 5
		}, {
			p: [
				top[1],
				top[0],
				top[3]
			],
			e: .9
		});
		m.push({
			p: Array.from({ length: 80 }, (_, n) => at(-8.049999999999999 + n * .44, 0, Z0 + (n % 2 ? .82 : .32))),
			t: 1
		}, {
			p: [at(-7.6, 0, -2.04), at(26, 0, -2.04)],
			fino: true,
			t: 1
		});
		m.push({
			p: Array.from({ length: 31 }, (_, n) => at(X0 + (n % 2 ? .82 : .32), 0, -2.55 + n * .44)),
			t: 1
		}, {
			p: [at(-7.539999999999999, 0, -2.1), at(-7.539999999999999, 0, 10)],
			fino: true,
			t: 1
		});
		const q = rnd(404);
		for (let n = 0; n < 70; n++) {
			const a = -7.199999999999999 + q() * 26;
			const b = -1.7000000000000002 + q() * 9;
			const l = (q() - .5) * .9;
			m.push({
				p: [at(a, 0, b), at(a + .5 * q(), 0, b + l)],
				fino: true,
				t: n % 3 ? 4 : 0
			});
		}
		const circ = (r) => Array.from({ length: 37 }, (_, n) => at(.2 + Math.cos(n / 36 * 6.2832) * r, 0, .4 + Math.sin(n / 36 * 6.2832) * r));
		m.push({
			p: circ(3.1),
			e: .45,
			t: 0
		}, {
			p: circ(2.82),
			fino: true,
			t: 0
		});
		if (dx > .1) {
			const f = [
				at(-.9, 0, .8),
				at(dx - .9, 0, .8),
				at(dx - .9, 0, -.8),
				at(-.9, 0, -.8)
			];
			m.push({
				f,
				k: .42,
				x: true
			});
			for (const z of [.85, -.85]) m.push({
				p: [at(-.9, 0, z), at(dx - 1, 0, z)],
				fino: true,
				t: 1
			});
		}
		const so = [
			[dx - 1, 1.05],
			[dx + 1, 1.05],
			[dx + 2.5, .5],
			[dx + 2.5, -1.2],
			[dx + 1, -1.05]
		].map(([a, b]) => at(a, 0, b));
		if (sombra) m.push({
			f: so,
			k: .85,
			x: true
		});
		return m;
	};
	const naLaje = (i) => {
		const d = (p) => p[1] - beira(p[0]);
		const corta = (a, b) => {
			const u = d(a) / (d(a) - d(b));
			return [mix(a[0], b[0], u), mix(a[1], b[1], u)];
		};
		return i.flatMap((q) => {
			if ("f" in q) {
				const o = [];
				q.f.forEach((a, k) => {
					const b = q.f[(k + 1) % q.f.length];
					if (d(a) >= 0) o.push(a);
					if (d(a) >= 0 !== d(b) >= 0) o.push(corta(a, b));
				});
				return o.length > 2 ? [{
					...q,
					f: o
				}] : [];
			}
			if ("p" in q) {
				const o = [];
				let l = [];
				q.p.forEach((a, k) => {
					const b = q.p[k + 1];
					if (d(a) >= 0) l.push(a);
					if (b && d(a) >= 0 !== d(b) >= 0) {
						l.push(corta(a, b));
						if (d(a) >= 0) {
							if (l.length > 1) o.push({
								...q,
								p: l
							});
							l = [];
						}
					}
				});
				if (l.length > 1) o.push({
					...q,
					p: l
				});
				return o;
			}
			return "dot" in q && d(q.dot) < 0 ? [] : [q];
		});
	};
	const rodaD = (dx) => {
		const c = [-1, 1].flatMap((a) => [0, 2].flatMap((b) => [-1, 1].map((d) => at(dx + a, b, d)))).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
		const meia = (q) => {
			const o = [];
			for (const p of q) {
				while (o.length > 1 && (o[o.length - 1][0] - o[o.length - 2][0]) * (p[1] - o[o.length - 2][1]) - (o[o.length - 1][1] - o[o.length - 2][1]) * (p[0] - o[o.length - 2][0]) <= 0) o.pop();
				o.push(p);
			}
			return o.slice(0, -1);
		};
		const f = [...meia(c), ...meia([...c].reverse())];
		const m = [0, 1].map((k) => f.reduce((a, p) => a + p[k], 0) / f.length);
		return {
			f: f.map((p) => {
				const l = Math.hypot(p[0] - m[0], p[1] - m[1]);
				return p.map((v, k) => v + (v - m[k]) / l * .62);
			}),
			k: 0
		};
	};
	return {
		at,
		beira,
		laje,
		naLaje,
		roda: rodaD
	};
};
const { at, beira: beira$1, laje: laje12, naLaje: naLaje12, roda: roda12 } = mesaDe(S12, [51, 41]);
const U12 = 7;
const Y12 = 11.6;
const PM = onde(HISTORIA4_PAREDE.fim, U12);
const XM = 44;
const MN = PM.x.length - 1;
const PE12 = 31;
const fundo12 = () => {
	const c = cidade3d(230, {
		p: [
			-2,
			2.4,
			2
		],
		yaw: -9,
		pitch: -11,
		f: 62
	}, -99, {
		so: true,
		semMesa: true,
		casa: () => [],
		semFumaca: true
	}).cena.g.slice(1);
	const mu = muro$1({
		x0: -8,
		x1: 84,
		y0: -3,
		y1: PE12,
		sd: 12,
		dentes: true,
		quebra: [
			[84, -3],
			[84.6, 1.4],
			[88.4, 1.6],
			[88.8, 6.4],
			[92.6, 6.8],
			[93, 13],
			[96.4, 13.4],
			[97, 21],
			[99.6, 21.4],
			[100, PE12]
		],
		falhas: [
			[
				79.5,
				11,
				3.4
			],
			[
				92,
				27,
				3.2
			],
			[
				73,
				28.6,
				2.2
			],
			[
				21,
				28.4,
				2.4
			]
		],
		apagadas: [[
			74,
			20,
			22,
			9
		], [
			16,
			23.6,
			30,
			4
		]]
	});
	const ch = [
		{
			f: [
				[-8, PE12],
				[128, PE12],
				[128, 64],
				[-8, 64]
			],
			k: 0
		},
		{
			f: [
				[-8, PE12],
				[128, PE12],
				[128, 64],
				[-8, 64]
			],
			k: .17,
			t: 5
		},
		{
			f: [
				[-8, PE12],
				[100, PE12],
				[100, 32.4],
				[-8, 32.4]
			],
			k: .7,
			x: true
		}
	];
	for (let k = -4; k < 16; k++) ch.push({
		p: [[k * 9, PE12], [60 + (k * 9 - 60) * 1.9, 64]],
		fino: true,
		t: 5
	});
	for (const y of [
		33.4,
		37,
		42.5,
		50
	]) ch.push({
		p: [[-8, y], [128, y]],
		fino: true,
		t: 5
	});
	for (let k = 0; k < 15; k++) {
		const x = -4 + hash(k, 5) * 104;
		for (const l of [
			-1,
			-.2,
			.6
		]) ch.push({
			p: [[x, 31.3], [x + l, 30 - 1.4 * hash(k, l * 10 + 20)]],
			fino: true,
			t: 1
		});
	}
	const be = [{
		p: [
			[84, -3],
			[84.6, 1.4],
			[88.4, 1.6],
			[88.8, 6.4],
			[92.6, 6.8],
			[93, 13],
			[96.4, 13.4],
			[97, 21],
			[99.6, 21.4],
			[100, PE12]
		],
		e: .5,
		t: 1
	}];
	return [
		...c,
		{
			i: mu,
			ferve: 0
		},
		{
			i: [...capa(-8, 84, -3, 2.6, 12), ...be],
			ferve: 0
		},
		{
			i: ch,
			ferve: 0
		}
	];
};
const poNoOmbro = (x, beiraO, t) => {
	if (t < 0) return [];
	const o = [];
	const mo = de(t, .05, .75);
	if (mo > .05) {
		const cima = Array.from({ length: 15 }, (_, k) => {
			const u = k / 14 * 2 - 1;
			const a = x + u * 4.6;
			return [a, beiraO(a) + .6 - (1.2 + .7 * hash(k, 91)) * mo * (1 - Math.abs(u) ** 3)];
		});
		const baixo = [...cima].reverse().map(([a]) => [a, beiraO(a) + 1]);
		o.push({
			p: cima.map(([a, b]) => [a, b - .25]),
			apaga: true,
			e: .6
		}, {
			f: [...cima, ...baixo],
			k: 1,
			t: 3
		});
		for (let k = 0; k < 16; k++) {
			const a = x + (hash(k, 95) - .5) * 6;
			o.push({
				f: roda(a, beiraO(a) - .2 - .9 * mo * hash(k, 96), .13, 5),
				k: 0
			});
		}
	}
	for (let k = 0; k < 90; k++) {
		const s = t - .8 * hash(k, 41);
		if (s < 0) continue;
		const a = x + (hash(k, 42) - .42) * 8;
		const fica = .8 + 6.4 * hash(k, 43) ** 1.7;
		const y = beiraO(a) + .8 + Math.min(fica, 5 * s + 5 * s * s);
		o.push({
			f: roda(a - .12 * (y - beiraO(a)), y, .14 + .14 * hash(k, 44), 5),
			k: 0
		});
	}
	return o;
};
const ninguemJoga = (t) => {
	const g = [{
		i: [...ceu(t, {
			ate: 40,
			esc: 1.1,
			anda: .3
		}), ...nuvens(t + 77)],
		ferve: 3
	}, {
		i: [],
		pix: congela("4-12a", fundo12)
	}];
	const u = cl((t - T12J.desce + .17) / .17);
	const bt = t - T12J.desce;
	const cai = u ** 1.8 - (bt > 0 ? .08 * Math.exp(-bt * 10) * Math.abs(Math.sin(bt * 21)) : 0);
	g.push({
		i: [],
		pix: frase({
			ws: HISTORIA4_PAREDE.fim,
			x: XM - PM.x[MN],
			y: Y12,
			u: U12,
			sem: { [MN]: [4] },
			soltos: { [MN]: [{
				a: 0,
				b: -1 + cai,
				grande: true,
				rasto: [
					0,
					-1,
					u
				]
			}] }
		})
	});
	const toque = (a, b) => 1 - (1 - cl((t - a) / (b - a))) ** 2.4;
	const an = (toque(.8, 1.2) + toque(1.28, 1.68) + toque(1.76, T12J.chega)) / 3;
	const dx = FIM * an;
	const [px, py] = at(dx, 1, 0);
	const h = 66;
	const segue = suave((an * 3 - .2) / 2.8);
	const lar = de(t, T12J.tira, T12J.espera);
	const esp = de(t, T12J.espera - .2, T12J.espera + .35);
	const susto = bt > .05 ? Math.exp(-(bt - .05) * 3.4) * cl((bt - .05) / .06) : 0;
	const od = de(t, T12J.dado, T12J.dado + .35);
	const om = de(t, T12J.ombro, T12J.viu);
	const yaw = t < T12J.ombro - .1 ? mix(-74, 76, de(t, .82, 1.56)) : mix(76 - 4 * de(t, T12J.ombro - .1, T12J.ombro), -80, om) - 5 * Math.sin(cl((t - T12J.viu) / .3) * Math.PI);
	const X = mix(mix(63.4, 66, segue), 63, lar) + .25 * Math.sin(t * 1.3);
	const Y = beira$1(X) - 29.4 + .985 * h - .5 * susto + .4 * od;
	const pe = de(t, 0, T12J.pega);
	const ini = [[X - 8, beira$1(X - 8) + 1.6], [X + 8, beira$1(X + 8) + 1.6]];
	const nd = [[px - 7, py + .4], [px - 3.8, py - 4.6]];
	const beE = [X - 5.6, beira$1(X - 5.6) + 1.5];
	const beD = [X + 7.4, beira$1(X + 7.4) + 1.6];
	const arco = Math.sin(lar * Math.PI) * 2.6;
	const mE = [0, 1].map((k) => mix(mix(ini[0][k], nd[0][k], pe), beE[k], lar) - (k ? arco : 0));
	const mD = [0, 1].map((k) => mix(mix(ini[1][k], nd[1][k], pe), beD[k], lar) - (k ? arco * 1.3 : 0));
	const inc = mix(mix(-7, 13, segue) + 2.5 * Math.sin(cl(an * 3 % 1) * Math.PI) * (t < T12J.chega ? 1 : 0), 3.5, lar) + 3 * esp * de(t, 3.2, 3.9) * (1 - de(t, 4.5, 4.7)) - 5 * susto + 2 * od * (1 - om) - 3.5 * om;
	const lado = t > 1.42;
	const antes = t < 1;
	const cab = mix(-12 + 4 * Math.sin(cl(t / .5) * Math.PI), mix(mix(10, -5, de(t, T12J.tira, T12J.espera)), 25, od) - 3 * susto, de(t, .82, 1.56)) * (1 - om) + (3 * Math.sin(om * Math.PI) + 11 * om);
	const pose = {
		...EM_PE,
		inc,
		cab
	};
	const r = {
		...DA_MANTA,
		mantaCaida: true,
		cotovelo: true,
		rosto: lado ? 1 : antes ? -1 : 0,
		yaw,
		sobe: t < 2 ? -.7 : -.25 * Math.sin(om * Math.PI),
		vento: .25 * sopro$2(t, X),
		semPiscar: t > 4.3,
		pasmo: Math.max(.7 * susto, .5 * de(t, T12J.viu - .08, T12J.viu + .14)),
		pegaE: [
			mE[0],
			mE[1],
			-1
		],
		pegaD: [
			mD[0],
			mD[1],
			1
		]
	};
	const el = figura(X, Y, h, pose, r);
	const br = naLaje12(figura(X, Y, h, pose, {
		...r,
		soBracos: true
	}));
	g.push({
		i: el,
		ferve: 2
	}, {
		i: laje12(dx),
		ferve: 0,
		treme: .05
	}, {
		i: br,
		ferve: 2
	}, {
		i: [roda12(dx), ...dado(px, py, S12, V12)],
		ferve: 0,
		treme: .08
	});
	const ox = X - 6;
	const oy = Y - .79 * h;
	const omb = (x) => x > X - 9.4 && x < X - 2.4 ? oy + .12 * (x - X + 4) ** 2 * .4 : beira$1(x) - .2;
	const ombro = (a) => {
		const d = X - 4.6 - a;
		return Y - .837 * h + (d > 0 ? .36 * d + .025 * d * d : .25 * d);
	};
	const cu = bt - .52;
	g.push({ i: [
		...poDeGiz(XM, 13.2, bt, {
			n: 60,
			w: 3,
			ate: omb,
			sd: 121,
			g: 20
		}),
		...poDeGiz(53, 13.2, bt - .02, {
			n: 90,
			w: 3.2,
			ate: omb,
			sd: 133,
			g: 20
		}),
		...baque(XM, Y12, bt, 2.8),
		...baque(ox - .8, oy - .6, cu, 2.1, 1)
	] }, {
		i: poNoOmbro(X - 7, ombro, cu),
		ferve: 0
	});
	return { g };
};
const CHAO = 55.7;
const QUEBRA = [
	[92, 2.5],
	[92.6, 6],
	[96, 6.2],
	[96.4, 11],
	[100, 11.4],
	[100.4, 18],
	[103.6, 18.4],
	[104, 26],
	[107, 26.4],
	[107.4, 38]
];
const chaoA = () => {
	const f = [
		[-8, 38],
		[128, 38],
		[128, 64],
		[-8, 64]
	];
	const o = [
		{
			f,
			k: 0
		},
		{
			f,
			k: .2,
			t: 5
		},
		{
			f: [
				[-8, 38],
				[107.4, 38],
				[106, 39.7],
				[-8, 39.7]
			],
			k: .7,
			x: true
		}
	];
	for (let k = -6; k < 20; k++) o.push({
		p: [[60 + (k * 9 - 60) * .8, 38], [60 + (k * 9 - 60) * 1.75, 64]],
		fino: true,
		t: 5
	});
	for (const y of [
		39.8,
		42.6,
		46.8,
		52.6,
		60.4
	]) o.push({
		p: [[-8, y], [128, y]],
		fino: true,
		t: 5
	});
	for (let k = 0; k < 40; k++) {
		const y = 39.5 + 22 * hash(k, 31) ** 1.2;
		const x = -6 + 132 * hash(k, 32);
		const l = .4 + (y - 38) * .08;
		o.push({
			p: [[x, y], [x + l, y + .1]],
			fino: true,
			t: k % 3 ? 4 : 1
		});
	}
	for (let k = 0; k < 26; k++) {
		const x = -6 + 112 * hash(k, 33);
		if (k % 3) for (const l of [
			-1,
			-.2,
			.6
		]) o.push({
			p: [[x, 38.3], [x + l, 37 - 1.3 * hash(k, l * 10 + 20)]],
			fino: true,
			t: 1
		});
		else {
			const s = .4 + .6 * hash(k, 34);
			const c = [
				[x - s, 39.2],
				[x - .5 * s, 38.5],
				[x + .7 * s, 38.6],
				[x + s, 39.2]
			];
			o.push({
				f: c,
				k: 0
			}, {
				f: c,
				k: .85,
				t: 1
			});
		}
	}
	return o;
};
const cidadeA = (dia) => cidade3d(240, {
	p: [
		-3,
		2.5,
		1
	],
	yaw: -13,
	pitch: -4,
	f: 62
}, -99, {
	so: true,
	semMesa: true,
	casa: () => [],
	semFumaca: true,
	sinoQuieto: true,
	dia
}).cena.g.slice(1);
const muroA = () => [{
	i: muro$1({
		x0: -34,
		x1: 92,
		y0: 2.5,
		y1: 38,
		sd: 17,
		dentes: true,
		quebra: QUEBRA,
		limpo: [-9, 90],
		falhas: [
			[
				2,
				33.6,
				2.8
			],
			[
				88,
				27,
				3.4
			],
			[
				97,
				32,
				3.2
			],
			[
				58,
				35.4,
				1.9
			],
			[
				30,
				34.8,
				1.8
			]
		],
		apagadas: [[
			34,
			28,
			40,
			6
		], [
			76,
			24,
			20,
			8
		]]
	}),
	ferve: 0
}, {
	i: [...capa(-34, 92, 2.5, 2.5, 17), {
		p: QUEBRA,
		e: .5,
		t: 1
	}],
	ferve: 0
}];
const parado$1 = (dia) => [
	...cidadeA(dia),
	...muroA(),
	{
		i: chaoA(),
		ferve: 0
	}
];
const PEM = 54.6;
const desvia = (x, y) => mix(y, y < 51.4 ? Math.min(y, 47.2) : Math.max(y, 55.3), suave((x - 70) / 12));
const MESA = {
	x: 84,
	y: 38.6,
	dado: [103, 35.3]
};
const mesaA = (dadoX = 0) => {
	const { x, y } = MESA;
	const top = [
		[x + 4, y - 3.6],
		[132, y - 3.6],
		[132, y],
		[x, y]
	];
	const esp = [
		[x, y],
		[132, y],
		[132, y + 2.4],
		[x, y + 2.4]
	];
	const o = [{
		f: roda(112, 55, 30, 20, 1.9),
		k: .6,
		x: true
	}];
	for (const [a, b, c] of [[
		x + 6,
		x + 9,
		52
	], [
		x + 1.6,
		x + 5.8,
		PEM
	]]) {
		const p = [
			[a, y + 2],
			[b, y + 2],
			[b + .3, c],
			[a - .3, c]
		];
		o.push({
			f: p,
			k: 0
		}, {
			f: p,
			k: .26,
			t: 5
		}, {
			p: [
				p[0],
				p[3],
				p[2],
				p[1]
			],
			e: .4,
			t: 1
		});
	}
	o.push({
		f: esp,
		k: 0
	}, {
		f: esp,
		k: .3,
		t: 5
	}, {
		p: [
			esp[1],
			esp[0],
			esp[3],
			esp[2]
		],
		e: .5,
		t: 0
	}, {
		p: Array.from({ length: 58 }, (_, k) => [x + .5 + k * .85, y + (k % 2 ? .6 : 1.8)]),
		fino: true,
		t: 1
	});
	o.push({
		f: top,
		k: 0
	}, {
		f: top,
		k: .5,
		t: 5
	}, {
		p: [
			top[1],
			top[0],
			top[3],
			top[2]
		],
		e: .7,
		t: 2
	}, {
		p: roda(103, y - 1.7, 8.6, 26, 1.25),
		fino: true,
		t: 0
	});
	if (dadoX) {
		const [a, b] = [dadoX, MESA.dado[1]];
		o.push({
			f: [
				[a - 1, b + 1.7],
				[a + 4.6, b + 1.5],
				[a + 4, b + .6],
				[a + 1, b + .7]
			],
			k: .8,
			x: true
		}, {
			f: roda(a, b, 2.5, 12),
			k: 0
		}, ...dado(a, b, 1.42, junta$1(gx(16), gy(-27))));
	}
	return o;
};
const cenaA = (o) => {
	const g = [{
		i: o.dia ? ceuDia(o.t + 40, { passaros: [[
			106,
			9,
			5,
			1.1,
			1.6
		]] }) : [...ceu(o.t, {
			ate: 40,
			esc: 1.1,
			anda: .3
		}), ...nuvens(o.t + 77)],
		ferve: 3
	}, {
		i: [],
		pix: congela(o.dia ? "4-Ad" : "4-An", () => parado$1(!!o.dia))
	}];
	if (o.frase) g.push({
		i: [],
		pix: frase(o.frase)
	});
	const ge = [...o.gente ?? [], {
		y: PEM,
		i: mesaA(o.dado)
	}].sort((a, b) => a.y - b.y);
	g.push({
		i: ge.flatMap((q) => q.i),
		ferve: o.ferve ?? 2
	});
	return g;
};
const sombraA = (x, y, h) => ({
	f: roda(x + .05 * h, y, .19 * h, 14, .032 * h),
	k: .6,
	x: true
});
const livroF = (x, y, s, ang, deita = 1) => {
	const a = ang * Math.PI / 180;
	const at = (p, q) => [x + (p * Math.cos(a) - q * Math.sin(a)) * s, y + (p * Math.sin(a) + q * Math.cos(a)) * s * deita];
	const R = (x0, y0, x1, y1) => [
		at(x0, y0),
		at(x1, y0),
		at(x1, y1),
		at(x0, y1)
	];
	return [
		{
			f: R(-1.12, -.92, 1.12, .92),
			k: 0
		},
		{
			f: R(-1, -.8, 1, .8),
			k: .95,
			t: 1
		},
		{
			f: R(-.9, .5, .94, .72),
			k: 0
		},
		{
			f: R(-.86, .54, .9, .68),
			k: .9,
			t: 3
		},
		{
			p: [at(-.72, -.8), at(-.72, .48)],
			apaga: true,
			e: .12 * s
		},
		{
			p: [
				at(-.4, -.5),
				at(.66, -.5),
				at(.66, .2),
				at(-.4, .2),
				at(-.4, -.5)
			],
			apaga: true,
			e: .1 * s
		},
		{
			p: roda(...at(.13, -.15), .18 * s, 8),
			apaga: true,
			e: .1 * s
		}
	];
};
const livroA = (x, y, s, ab) => {
	const o = [];
	for (const l of [-1, 1]) {
		const w = mix(.25, 1.15, ab) * s;
		const f = [
			[x, y + .35 * s],
			[x, y - .75 * s],
			[x + l * w, y - 1.02 * s],
			[x + l * w, y + .08 * s]
		];
		o.push({
			f: f.map(([a, b]) => [a + l * .16 * s, b + (b > y - .3 * s ? .18 : -.16) * s]),
			k: 0
		}, {
			f,
			k: .97,
			t: 3
		});
		for (const k of [
			.25,
			.5,
			.75
		]) o.push({
			p: [[x + l * .2 * w, y - (.62 - k * .8) * s], [x + l * .8 * w, y - (.78 - k * .8) * s]],
			apaga: true,
			fino: true
		});
	}
	return [...o, {
		p: [[x, y + .35 * s], [x, y - .75 * s]],
		apaga: true,
		e: .12 * s
	}];
};
const barriga = (x, gyy, h, d, ang) => {
	const cx = x;
	const cy = gyy - (.545 - d) * h;
	const a = ang * Math.PI / 180;
	const at = (p, q) => [cx + (p * Math.cos(a) - q * Math.sin(a)) * .118 * h, cy + (p * Math.sin(a) + q * Math.cos(a)) * .1 * h];
	const q = [
		[-1, -.86],
		[-.86, -1],
		[.86, -1],
		[1, -.86],
		[1, .86],
		[.86, 1],
		[-.86, 1],
		[-1, .86]
	].map(([p, r]) => at(p, r));
	const m = [cx, cy];
	const inch = (k) => q.map(([p, r]) => {
		const l = Math.hypot(p - m[0], r - m[1]);
		return [p + (p - m[0]) / l * k * h, r + (r - m[1]) / l * k * h];
	});
	const peito = [
		[cx - .085 * h, cy - .185 * h],
		[cx + .085 * h, cy - .185 * h],
		at(.97, -.8),
		at(.9, -.2),
		at(-.9, -.2),
		at(-.97, -.8)
	];
	const o = [
		{
			f: inch(.016),
			k: 0
		},
		{
			f: inch(.007),
			k: .97
		},
		{
			f: [
				[cx - .085 * h, cy - .185 * h],
				[cx + .085 * h, cy - .185 * h],
				at(1.02, -.9),
				at(-1.02, -.9)
			],
			k: 0
		},
		{
			f: q,
			k: 0
		},
		{
			f: q,
			k: .5
		},
		{
			f: peito,
			k: 0
		},
		{
			f: peito,
			k: .5
		}
	];
	o.push({
		f: [
			at(.55, -.8),
			at(1, -.86),
			at(1, .86),
			at(.55, 1)
		],
		k: .45,
		x: true
	}, {
		f: [
			at(-.8, 1),
			at(.8, 1),
			at(.62, 1.2),
			at(-.62, 1.2)
		],
		k: .5,
		x: true
	}, {
		p: [at(-.92, .98), at(.92, .98)],
		apaga: true,
		e: .012 * h
	}, {
		p: [
			at(-.93, .8),
			at(-.93, -.84),
			at(.86, -.88)
		],
		c: false,
		e: .008 * h,
		t: 2
	});
	for (const [p, r, u, v] of [
		[
			-.9,
			-1,
			-.5,
			-1.8
		],
		[
			.9,
			-1,
			.42,
			-1.8
		],
		[
			-.3,
			-1,
			-.2,
			-1.8
		],
		[
			.4,
			-1,
			.25,
			-1.8
		],
		[
			-.8,
			1,
			-.9,
			1.9
		],
		[
			.8,
			1,
			.8,
			1.9
		],
		[
			.1,
			1.2,
			.12,
			1.9
		],
		[
			-.35,
			1.2,
			-.42,
			1.8
		]
	]) o.push({
		p: [at(p * .94, r * .96), at(u, v)],
		apaga: true,
		e: .0068 * h
	});
	return o;
};
const ELE = {
	saia: .2,
	listras: 1,
	cabelo: "curto",
	cheio: .44
};
const DONA = {
	saia: .26,
	listras: 3,
	cabelo: "coque",
	cheio: .6
};
const FALA1 = {
	x: 12,
	y: 12.7,
	u: 3
};
const palmas = (x, y, h, k, sac = 0) => ({
	aberta: true,
	cotovelo: true,
	pegaE: [
		x - mix(.2, .275, k) * h,
		y - mix(.46, .815, k) * h - sac,
		-1
	],
	cotE: [x - mix(.16, .195, k) * h, y - mix(.62, .665, k) * h - sac * .5],
	pegaD: [
		x + mix(.2, .275, k) * h,
		y - mix(.46, .815, k) * h + sac,
		1
	],
	cotD: [x + mix(.16, .195, k) * h, y - mix(.62, .665, k) * h + sac * .5]
});
const T1P = {
	foge: 1.45,
	volta: 2.15,
	inclina: 2.6,
	olha: 3
};
const asMaosVazias = (t) => {
	const h = 40;
	const x = 37;
	const foge = de(t, T1P.foge, T1P.foge + .5) * (1 - salta(t, T1P.volta, T1P.volta + .16));
	const foge2 = de(t, 3.7, 4.8);
	const anca = Math.sin(cl((t - T1P.volta + .1) / .34) * Math.PI);
	const mostra = salta(t, .1, .45);
	const sac = .012 * h * Math.sin(t * 9) * (de(t, .4, .6) * (1 - de(t, 1.3, 1.6)) + de(t, 3.1, 3.3) * (1 - de(t, 4, 4.4)));
	const nota = de(t, T1P.foge + .2, T1P.foge + .45) * (1 - de(t, T1P.volta + .15, T1P.volta + .35));
	const nela = de(t, T1P.olha, T1P.olha + .15) * (1 - de(t, 4.3, 4.45));
	const ele = figura(x + .5 * anca, CHAO, h, {
		le: [-9 + 7 * anca, -2 - 5 * anca],
		ld: [9 + 5 * anca, 3],
		be: [0, 0],
		bd: [0, 0],
		inc: -5 * anca + 1.4 * Math.sin(t * 1.6),
		cab: 5 * anca + 4 * Math.sin(t * 1.9) - 5 * nela
	}, {
		...ELE,
		rosto: 0,
		ri: .9,
		dentes: true,
		semPiscar: true,
		sobe: .1 - .5 * nota,
		olhar: [.9 * nela + .001 - .3 * nota, .9 * nota],
		yaw: 14 * nela,
		vento: .4 * sopro$2(t, x),
		...palmas(x + .5 * anca, CHAO, h, mostra, sac)
	});
	const b = barriga(x + .5 * anca * 1.6 - .2 * anca, CHAO, h, .045 * foge + .03 * foge2, 4 + 9 * foge + 6 * foge2 - 5 * anca + 1.2 * Math.sin(t * 1.6));
	const su = (t - 3.3) / .9;
	const gota = su > 0 && su < 1 ? [{
		f: roda(x - .07 * h, CHAO - .93 * h + .12 * h * su * su, .012 * h, 8, .019 * h),
		k: 0
	}, {
		dot: [
			x - .07 * h,
			CHAO - .93 * h + .12 * h * su * su,
			.32
		],
		t: 3
	}] : [];
	const X = 66;
	const H = 38;
	const cu = de(t, T1P.inclina, T1P.inclina + .6);
	const bate = Math.max(0, Math.sin(t * 9.4)) * (1 - cu);
	const ela = figura(X - 2.5 * cu, CHAO, H, {
		le: [-6 - 3 * cu, -2],
		ld: [7, 3 + 9 * bate],
		be: [0, 0],
		bd: [0, 0],
		inc: 1 - 13 * cu,
		cab: -7 - 5 * cu + 1.4 * bate
	}, {
		...DONA,
		rosto: -1,
		serio: true,
		vento: .4 * sopro$2(t, X),
		cotovelo: true,
		pegaE: [
			X - 2.5 * cu + (.075 - .09 * cu) * H,
			CHAO - (.615 - .01 * cu) * H,
			-1
		],
		pegaD: [
			X - 2.5 * cu - (.05 + .1 * cu) * H,
			CHAO - (.6 - .01 * cu) * H,
			1
		]
	});
	return {
		dia: 1,
		g: cenaA({
			dia: true,
			t,
			frase: {
				ws: HISTORIA4_PAREDE.livro,
				...FALA1
			},
			gente: [{
				y: CHAO,
				i: [
					sombraA(x, CHAO, h),
					...ele,
					...b,
					...gota
				]
			}, {
				y: 55.6,
				i: [sombraA(X, CHAO, H), ...ela]
			}]
		})
	};
};
const T3P = {
	cai: 1.45,
	chao: 1.62,
	elaRi: 2.05,
	eleRi: 2.35,
	apanha: 2.75,
	abre: 3.05,
	sai: 3.3
};
const oLivro = (t) => {
	const h = 40;
	const H = 38;
	const x0 = 37;
	const X0 = 62;
	const desce = [
		.25,
		.65,
		1.05
	].reduce((a, k) => a + salta(t, k, k + .16), 0) / 3 * .2 + (t > T3P.cai ? .12 * cl((t - T3P.cai) / .06) : 0);
	const aperta = de(t, .2, .5) * (1 - de(t, T3P.cai, T3P.chao));
	const quer = (t < T3P.cai ? 1 : 0) * Math.sin(t * 23) * .25 * aperta;
	const rE = de(t, T3P.elaRi, T3P.elaRi + .25);
	const rM = de(t, T3P.eleRi, T3P.eleRi + .25);
	const chao = de(t, T3P.cai, T3P.chao + .12) * (1 - de(t, T3P.elaRi - .1, T3P.elaRi + .1));
	const ab = Math.sin(cl((t - 2.4) / .7) * Math.PI) ** .8;
	const anda = de(t, T3P.sai, T3P.sai + .25);
	const s = Math.max(0, t - T3P.sai);
	const xe = x0 + 6 * de(t, 2.7, 3.2) - 27 * Math.max(0, s - .08) * mix(.5, 1, cl(s));
	const xa = mix(X0, 52.2, de(t, 2.75, 3.3)) - 27 * Math.max(0, s - .08) * mix(.5, 1, cl(s));
	const g = [];
	const bob = (r, f) => r * Math.abs(Math.sin(t * 9 + f)) * .35;
	const lc = [42, 55.5];
	const uq = cl((t - T3P.cai) / (T3P.chao - T3P.cai)) ** 2;
	const noAr = [mix(x0, lc[0], uq), mix(CHAO - .27 * h, lc[1] - .6, uq)];
	const mao = [xe + (anda > 0 ? -.2 : .19) * h, CHAO - .6 * h];
	const pega = de(t, T3P.apanha, T3P.abre);
	const lv = t < T3P.apanha ? noAr : [mix(lc[0], mix(mao[0], xe - .215 * h, anda), pega), mix(lc[1] - .6, mao[1], pega) - 2 * Math.sin(pega * Math.PI)];
	const dir = t > T3P.sai + .06 ? -1 : 1;
	const passo = (xx) => andando(xx / (.36 * h) * (Math.PI / 2), 1);
	const esp = (p) => ({
		le: [-p.ld[0], -p.ld[1]],
		ld: [-p.le[0], -p.le[1]],
		be: [-p.bd[0], -p.bd[1]],
		bd: [-p.be[0], -p.be[1]],
		inc: -(p.inc ?? 0),
		cab: -(p.cab ?? 0)
	});
	const agacha = {
		le: [34, -38],
		ld: [62, -28],
		be: [0, 0],
		bd: [0, 0],
		inc: 30,
		cab: 6
	};
	const yaw = t < T3P.eleRi ? 26 * chao * .3 : t < 3.24 ? 72 : mix(72, -72, de(t, 3.24, 3.44));
	const pe = mistura(mistura({
		le: [-7 + 10 * aperta, -2 - 14 * aperta],
		ld: [7 - 10 * aperta, 3 + 14 * aperta],
		be: [-14, -8],
		bd: [14, 8],
		inc: quer * 6 + 2 * chao,
		cab: 6 * chao + 5 * rM * Math.sin(t * 9) * (1 - ab)
	}, agacha, ab), esp(passo(-xe)), anda);
	const bx = [lv[0], lv[1]];
	const naMao = t > 2.55;
	const ele = figura(xe + quer, CHAO - bob(rM * (1 - ab) * (1 - anda), 0), h, pe, {
		...ELE,
		rosto: t < T3P.eleRi ? 0 : dir,
		yaw,
		dentes: t < T3P.cai,
		ri: t < T3P.cai ? .9 : .9 * rM * (1 - .4 * anda),
		sobe: t < T3P.eleRi ? -.95 * chao : 0,
		semPiscar: t < T3P.eleRi,
		olhar: t < T3P.cai ? [.5 * Math.sin(t * 7), .2] : t < T3P.eleRi ? [.1, .8 * chao] : void 0,
		pasmo: t > T3P.cai && t < T3P.eleRi ? .5 * chao : 0,
		cotovelo: true,
		vento: .3 * sopro$2(t, xe),
		...naMao ? { [dir > 0 ? "pegaD" : "pegaE"]: [
			bx[0] + (anda > .5 ? 1.4 : 0),
			bx[1] + (t < T3P.apanha ? 0 : 1.6),
			dir > 0 ? 1 : -1
		] } : palmas(xe + quer, CHAO, h, 1 - .85 * de(t, T3P.chao + .1, 2.4), .6 * aperta * Math.sin(t * 19))
	});
	const junto = de(t, 2.9, 3.3);
	const pa = mistura({
		le: [-6, -2],
		ld: [7, 3],
		be: [-20, -40],
		bd: [16, 10],
		inc: -5 * chao - 6 * junto + 7 * rE * (1 - junto),
		cab: -14 * chao + (-10 + 6 * Math.sin(t * 8.5)) * rE * (1 - junto) - 8 * junto
	}, {
		...esp(passo(-xa + 5)),
		inc: -9,
		cab: -5
	}, anda);
	const ela = figura(xa, CHAO - bob(rE * (1 - junto), 1), H, pa, {
		...DONA,
		rosto: -1,
		ri: rE * (1 - .35 * anda),
		pasmo: .4 * chao,
		cotovelo: true,
		vento: .3 * sopro$2(t, xa),
		...t < 1.9 ? {
			pegaE: [
				xa + .075 * H,
				CHAO - .615 * H,
				-1
			],
			pegaD: [
				xa - .05 * H,
				CHAO - .6 * H,
				1
			]
		} : junto > .3 ? { pegaE: [
			mix(xa - .1 * H, bx[0] + 3, junto),
			mix(CHAO - .5 * H, bx[1] + 1.2, junto),
			-1
		] } : {
			pegaE: [
				xa - mix(.02, .075, rE) * H,
				CHAO - mix(.6, .775, rE) * H,
				-1
			],
			cotE: [xa - .135 * H, CHAO - mix(.6, .64, rE) * H],
			pegaD: [
				xa - mix(.05, .02, rE) * H,
				CHAO - .6 * H,
				1
			]
		}
	});
	const li = t < T3P.cai ? barriga(xe + quer, CHAO, h, desce + .02, 6 + 10 * Math.sin(t * 5) * aperta) : t < T3P.abre ? livroF(lv[0], lv[1], .105 * h, mix(mix(12, -6, uq), 0, pega), mix(mix(1, .42, uq), 1, pega)) : livroA(lv[0], lv[1] - .4, .088 * h, de(t, T3P.abre, T3P.abre + .3));
	const q = t - T3P.chao;
	const po = q > 0 && q < .5 ? Array.from({ length: 10 }, (_, n) => {
		const a = n / 10 * 6.28;
		const r = 3.4 + 4 * (1 - Math.exp(-q * 6));
		return {
			f: roda(lc[0] + Math.cos(a) * r, lc[1] + Math.sin(a) * r * .25 - q * 2, .6 + 2 * q, 8, .4 + 1.4 * q),
			k: .6 * (1 - q / .5),
			t: 1,
			v: true
		};
	}) : [];
	g.push({
		y: 55.6,
		i: [sombraA(xa, CHAO, H), ...ela]
	}, {
		y: CHAO,
		i: [sombraA(xe, CHAO, h), ...ele]
	}, {
		y: 55.800000000000004,
		i: [...li, ...po]
	});
	return {
		dia: 1,
		g: cenaA({
			dia: true,
			t: t + 10,
			frase: {
				ws: [...HISTORIA4_PAREDE.livro.slice(0, 3), "conf"],
				...FALA1
			},
			gente: g
		})
	};
};
const FALA4 = {
	x: 7,
	y: 14.4,
	u: 4.3
};
const T4P = {
	chega: 1.35,
	giz: 1.55,
	cresce: 1.8,
	toma: 2.6,
	marca: 3.2
};
const VEM4 = [
	[
		-1,
		8,
		47.5,
		27,
		1.7,
		5
	],
	[
		1,
		78,
		46.8,
		26.5,
		1.9,
		8
	],
	[
		-1,
		24,
		49,
		28,
		2.1,
		1
	],
	[
		1,
		62,
		48.4,
		27.6,
		2.5,
		7
	],
	[
		-1,
		41,
		50.4,
		29,
		2.75,
		2
	],
	[
		-1,
		15,
		54.6,
		32,
		2.6,
		3
	],
	[
		1,
		71,
		54.4,
		32,
		3,
		6
	],
	[
		-1,
		33,
		56.6,
		33.5,
		3.2,
		7
	],
	[
		1,
		53,
		56.8,
		33.5,
		3.5,
		5
	],
	[
		-1,
		1,
		59,
		35,
		3.3,
		6
	],
	[
		1,
		81,
		60,
		35.4,
		3.8,
		1
	],
	[
		-1,
		22,
		61.4,
		36,
		4,
		8
	]
];
const aFraseNaParede = (t) => {
	const ws = HISTORIA4_PAREDE.casa;
	const c = de(t, T4P.cresce, T4P.toma);
	const u0 = 2.2;
	const u = mix(u0, FALA4.u, c);
	const L = onde(ws, 1);
	const meio = (L.x[3] + .3) / 2;
	const bx = 57;
	const by = 14.4;
	const x = mix(bx - meio * u0 - .6, FALA4.x, c);
	const n = L.x.length - 1;
	const mr = cl((t - T4P.marca) / .1);
	const mp = t >= T4P.marca + .14;
	const f = t < T4P.chega ? void 0 : {
		ws,
		x,
		y: mix(by, FALA4.y, c),
		u,
		so: [0, mr > 0 ? n : n - 1],
		sem: mr > 0 && !mp ? { [n]: mr < 1 ? [1, 5] : [1] } : void 0
	};
	const ge = VEM4.map(([l, xp, y0, h, t0, r], k) => {
		const y = 46 + (y0 - 46) * .7;
		const v = 15 + 2.4 * hash(k, 77);
		const de0 = l < 0 ? -12 : 132;
		const t1 = t0 - .6 + Math.abs(xp - de0) / (v * 1.8);
		const w = cl((t - t0 + .6) / (t1 - t0 + .6));
		const xx = mix(de0, xp, w < .8 ? w * 1.11 : 1 - (1 - w) ** 2 * 2.8);
		const an = 1 - de(t, t1 - .25, t1 + .05);
		const vira = de(t, t1 - .1, t1 + .4);
		const dir = l < 0 ? 1 : -1;
		const p0 = andando(Math.abs(xx - de0) / (.36 * h) * (Math.PI / 2) + k, 1);
		const pa = dir > 0 ? p0 : {
			le: [-p0.ld[0], -p0.ld[1]],
			ld: [-p0.le[0], -p0.le[1]],
			be: [-p0.bd[0], -p0.bd[1]],
			bd: [-p0.be[0], -p0.be[1]],
			inc: -(p0.inc ?? 0),
			cab: 0
		};
		const yy = desvia(xx, y);
		return {
			y: yy,
			i: w <= 0 ? [] : [sombraA(xx, yy, h), ...figura(xx, yy, h, mistura({
				...EM_PE,
				cab: 3 * Math.sin(t * 1.3 + k)
			}, pa, an), {
				...FILA$1[r],
				barba: vira < .6 && FILA$1[r].barba,
				rosto: vira > .5 ? 2 : dir,
				yaw: dir * mix(78, 180, vira),
				vento: .3 * sopro$2(t, xx)
			})]
		};
	});
	const g = cenaA({
		t: t + 20,
		frase: f,
		gente: ge
	});
	const e = 1 - (1 - cl(t / T4P.chega)) ** 2.2;
	const px = mix(104, bx, e);
	const py = mix(-16, by, e) + 1.2 * Math.sin(t * 3) * (1 - e);
	const some = de(t, T4P.chega + .02, T4P.giz + .16);
	const fio = Array.from({ length: 11 }, (_, k) => {
		const m = k / 10;
		const q = 1 - .8 * suave((t - T4P.chega + .35) / .4);
		return [px + 8 + m * 26 * q, py + 3 + (4 * m + 2.4 * m * Math.sin(m * 6 - t * 5)) * q];
	});
	return {
		g,
		b: some < 1 ? [{
			w: HISTORIA4_PAREDE.casa.slice(0, 3),
			x: px,
			y: py,
			tx: 0,
			ty: 0,
			s: 1.533,
			livre: true,
			fio,
			some: (a, b) => cl(some * 1.5 - .5 * hash(Math.round(a * 1.6), Math.round(b * 1.6)))
		}] : []
	};
};
const espelho = (p) => ({
	le: [-p.ld[0], -p.ld[1]],
	ld: [-p.le[0], -p.le[1]],
	be: [-p.bd[0], -p.bd[1]],
	bd: [-p.be[0], -p.be[1]],
	inc: -(p.inc ?? 0),
	cab: -(p.cab ?? 0)
});
const passada$1 = (dist, h, dir, f = 0) => {
	const p = andando(Math.abs(dist) / (.36 * h) * (Math.PI / 2) + f, 1);
	return dir > 0 ? p : espelho(p);
};
const RP$1 = [
	FILA$1[1],
	FILA$1[7],
	FILA$1[6],
	FILA$1[5],
	FILA$1[2],
	FILA$1[3],
	FILA$1[8]
];
const NA_PRACA = (l) => l.map(([x, y, h, r], k) => ({
	x,
	y: 46 + (y - 46) * .72,
	h,
	r: RP$1[r],
	l: x < 50 ? 1 : -1,
	k
}));
const T11P = {
	pousa: 1,
	esq: 1.45,
	dir: 2.15,
	vira: 2.85,
	maos: 3.2,
	baixam: 3.75
};
const LONGE11 = NA_PRACA([
	[
		-3,
		46.4,
		26,
		3
	],
	[
		9,
		47,
		26.4,
		0
	],
	[
		73,
		46.6,
		26.4,
		4
	],
	[
		86,
		46.4,
		26,
		1
	],
	[
		97,
		47,
		26.4,
		5
	],
	[
		110,
		46.6,
		26,
		0
	],
	[
		1,
		51,
		29.5,
		5
	],
	[
		15,
		52,
		30,
		2
	],
	[
		71,
		53,
		30,
		6
	],
	[
		-5,
		57,
		33.4,
		1
	],
	[
		9,
		59,
		34,
		4
	],
	[
		79,
		59.4,
		34,
		5
	]
]);
const sobrouEle = (t) => {
	const h = 36;
	const x = 45;
	const y = 55.6;
	const po = salta(t, T11P.pousa - .12, T11P.pousa);
	const bt = t - T11P.pousa;
	const yaw = 180 + mix(mix(0, 78, de(t, T11P.esq, T11P.esq + .32)), -78, de(t, T11P.dir, T11P.dir + .42)) * 1;
	const g1 = de(t, T11P.vira, T11P.vira + .34);
	const cm = de(t, T11P.maos - .15, T11P.maos + .3);
	const fim = de(t, 4.1, 4.7);
	const rosto = g1 < .42 ? 2 : g1 < .8 ? 1 : 0;
	const balanca = (1 - po) * 1.5 * Math.sin(t * 3.4);
	const ch = [sombraA(x, y, h), ...figura(x, y + (bt > 0 ? .25 * Math.exp(-bt * 9) * Math.sin(bt * 40) : 0), h, {
		...EM_PE,
		inc: balanca - 1.2 * fim,
		cab: -balanca + (rosto === 0 ? -5 * fim + 2 * Math.sin(t * 2.6) : 0)
	}, {
		...DA_MANTA,
		rosto,
		...rosto === 2 ? {
			yaw: (yaw + 180) % 360 - 180,
			pontas: 1 - po
		} : rosto === 1 ? { yaw: 60 } : {
			yaw: 0,
			serio: true,
			semPiscar: t < 4.2,
			sobe: .12,
			...palmas(x, y, h, cm)
		},
		vento: .25 * sopro$2(t, x)
	})];
	const poe = bt > 0 && bt < .5 ? [-1, 1].flatMap((l) => [
		0,
		1,
		2
	].map((n) => ({
		f: roda(x + l * (2.6 + n * 1.1 + 4 * bt), 55.4 - 1.6 * bt * (n % 2), .5 + 1.5 * bt, 8, .35 + bt),
		k: .6 * (1 - bt / .5),
		t: 1,
		v: true
	}))) : [];
	const ge = LONGE11.map(({ x: a, y: b0, h: H, r, l, k }) => {
		const b = desvia(a, b0);
		const bx = de(t, T11P.baixam + .35 * hash(k, 4), T11P.baixam + .5 + .35 * hash(k, 4));
		const mao = k % 3 === 0 ? { [l > 0 ? "pegaD" : "pegaE"]: [
			a + l * .05 * H,
			b - .66 * H,
			l
		] } : {};
		return {
			y: b,
			i: [sombraA(a, b, H), ...figura(a, b, H, {
				...EM_PE,
				be: [-8 - 4 * hash(k, 7), -4],
				bd: [8 + 4 * hash(k, 8), 5],
				inc: l * (-2.5 + 3 * bx) + .8 * Math.sin(t * 1.2 + k),
				cab: l * (-2 + 25 * bx)
			}, {
				...r,
				rosto: l,
				yaw: l * mix(80, 70, bx),
				vento: .3 * sopro$2(t, a),
				...mao
			})]
		};
	});
	return { g: cenaA({
		t: t + 60,
		dado: 103,
		frase: {
			ws: HISTORIA4_PAREDE.voce,
			...FALA4
		},
		gente: [...ge, {
			y,
			i: [...ch, ...poe]
		}]
	}) };
};
const T13P = {
	giz: .55,
	oco: 1.2,
	desfaz: 1.6,
	cai: 2,
	chao: 2.42,
	ombros: 2.85,
	vao: 3.35
};
const ELE13 = {
	x: 44.6,
	y: 53.2,
	h: 32
};
const folha = (Q, g) => {
	const D = new Int8Array(Q.W * Q.H);
	pintaVivo(D, Q.W, Q.H, { g }, {
		bx: Q.bx,
		by: Q.by,
		sc: Q.sc,
		cheia: true
	}, 0, -9);
	return D;
};
let GUARDA = null;
const pose13 = {
	...EM_PE,
	be: [-16, -8],
	bd: [16, 8]
};
const partes13 = (Q) => {
	if (GUARDA && GUARDA.W === Q.W && GUARDA.H === Q.H) return GUARDA;
	const { W, H } = Q;
	const de0 = (manta) => folha(Q, [{
		i: figura(ELE13.x, ELE13.y, ELE13.h, pose13, {
			...DA_MANTA,
			manta,
			rosto: 0,
			yaw: 0,
			serio: true,
			semPiscar: true
		}),
		ferve: 0
	}]);
	const A = de0(true);
	const B = de0(false);
	const cx = ELE13.x * Q.sc + Q.bx | 0;
	const dif = new Uint8Array(W * H);
	for (let k = 0; k < W * H; k++) if (A[k] !== B[k]) dif[k] = 1;
	const r = Math.max(1, Math.round(Q.sc * .42));
	const passa = (M, quer) => {
		const N = new Uint8Array(W * H);
		for (let y = r; y < H - r; y++) for (let x = Math.max(r, cx - 90); x < Math.min(W - r, cx + 90); x++) {
			let v = 1 - quer;
			for (let b = -r; b <= r && v !== quer; b++) for (let a = -r; a <= r; a++) if (M[(y + b) * W + x + a] === quer) {
				v = quer;
				break;
			}
			N[y * W + x] = v;
		}
		return N;
	};
	const cheio = passa(passa(dif, 1), 0);
	const manta = new Int8Array(W * H).fill(-9);
	const caixa = [
		1e9,
		-1e9,
		1e9,
		-1e9
	];
	const beira = [];
	for (let y = 2; y < H - 2; y++) for (let x = 2; x < W - 2; x++) {
		const k = y * W + x;
		if (cheio[k] && A[k] !== -9) {
			manta[k] = A[k];
			caixa[0] = Math.min(caixa[0], x);
			caixa[1] = Math.max(caixa[1], x);
			caixa[2] = Math.min(caixa[2], y);
			caixa[3] = Math.max(caixa[3], y);
		}
		if (B[k] !== -9 && B[k] !== -2) {
			let f = false;
			for (let b = -2; b <= 2 && !f; b++) for (let a = -2; a <= 2; a++) if (B[k + b * W + a] === -9) {
				f = true;
				break;
			}
			if (f || (x + y) % 2 === 0 && B[k - 1] === -2 && hash(x, y) < .35) beira.push([
				x,
				y,
				hash(x * 3 + 1, y * 7 + 2)
			]);
		}
	}
	return GUARDA = {
		W,
		H,
		corpo: B,
		manta,
		caixa,
		beira
	};
};
const monte = (x, y, s, k) => {
	const top = (u) => (.2 + .86 * Math.sin(Math.PI * cl((u + 1) / 2)) ** .8 + .2 * Math.sin(u * 5 + 1) - .16 * Math.sin(u * 11)) * (1 - .25 * u * u);
	const N = 22;
	const p = [
		...Array.from({ length: 23 }, (_, n) => {
			const u = n / N * 2 - 1;
			return [x + u * 5.2 * s * mix(.7, 1, k), y - 2.5 * s * k * Math.max(.08, top(u))];
		}),
		[x + 5 * s, y + .5 * s],
		[x + 1.5 * s, y + .9 * s],
		[x - 2 * s, y + .7 * s],
		[x - 5 * s, y + .5 * s]
	];
	const o = [
		{
			f: roda(x + .8, y + .6 * s, 6.2 * s, 18, .9 * s),
			k: .7,
			x: true
		},
		{
			f: p.map(([a, b]) => [x + (a - x) * 1.05, y + (b - y) * 1.14 + (b < y ? -.25 : .2)]),
			k: 0
		},
		{
			f: p,
			k: .98,
			t: 1
		}
	];
	for (const [u0, u1, d] of [
		[
			-.86,
			-.3,
			.3
		],
		[
			-.5,
			.3,
			.42
		],
		[
			.05,
			.8,
			.34
		],
		[
			-.7,
			.1,
			.78
		],
		[
			.2,
			.92,
			.74
		]
	]) o.push({
		p: Array.from({ length: 8 }, (_, n) => {
			const u = mix(u0, u1, n / 7);
			return [x + u * 5.2 * s, y - 2.5 * s * k * Math.max(.08, top(u)) * (1 - d) + .25 * s * d];
		}),
		apaga: true,
		e: .42 * s
	});
	for (const [u, v] of [
		[-.42, -.2],
		[.16, .02],
		[.55, .7]
	]) o.push({
		p: [[x + u * 5.2 * s, y - 2.2 * s * k * top(u)], [x + v * 5.2 * s, y + .5 * s]],
		apaga: true,
		fino: true
	});
	return o;
};
const giz13 = (t) => {
	let D = null;
	return (X, Y, Q) => {
		if (!D) {
			const { W, H, sc } = Q;
			const P = partes13(Q);
			D = new Int8Array(W * H).fill(-9);
			const poe = (x, y, v) => {
				const a = Math.round(x);
				const b = Math.round(y);
				if (a >= 0 && b >= 0 && a < W && b < H) D[b * W + a] = v;
			};
			const oco = (t - T13P.giz) / (T13P.oco - T13P.giz);
			if (oco < 1) {
				for (let k = 0; k < W * H; k++) if (P.corpo[k] !== -9 && (oco <= 0 || hash(k % W * 5 + 1, Math.floor(k / W) * 3 + 9) > oco)) D[k] = P.corpo[k];
			}
			if (oco > 0) for (const [x, y, q] of P.beira) {
				const alto = 1 - (ELE13.y * sc + Q.by - y) / (ELE13.h * sc);
				const s = t - T13P.desfaz - .62 * alto - .3 * q;
				if (s < 0) {
					if (hash(x, y + 77) < oco * 3) poe(x, y, q < .6 ? 9 : 3);
				} else if (s < .95 && q * 7 % 1 > s * .75) poe(x + sc * (s * (.6 + 2.2 * q) + 1.7 * s * s), y + sc * (1.2 * s * (q - .35) + 5.5 * s * s * (.5 + q)), q < .5 ? 3 : 1);
			}
			const s = t - T13P.cai;
			const [x0, x1, y0, y1] = P.caixa;
			const solo = (ELE13.y - .3) * sc + Q.by;
			if (s < .75) for (let y = y1; y >= y0; y--) for (let x = x0; x <= x1; x++) {
				const v = P.manta[y * W + x];
				if (v === -9) continue;
				if (s <= 0) {
					D[y * W + x] = v;
					continue;
				}
				const m = (x - x0) / (x1 - x0) - .5;
				const yy = y + sc * (95 * s * s) * (.86 + .28 * Math.cos(m * 7));
				if (yy < solo - 1) {
					const xx = x + m * sc * 5 * cl(s * 3) + sc * .5 * Math.sin(y * .12 + s * 14);
					poe(xx, yy, v);
					poe(xx, yy + 1, v);
					poe(xx + 1, yy, v);
				}
			}
		}
		return D[Y * Q.W + X];
	};
};
const EM13 = NA_PRACA([
	[
		-3,
		46.2,
		25,
		3
	],
	[
		10,
		45.6,
		24.6,
		0
	],
	[
		22,
		45.8,
		24.4,
		6
	],
	[
		74,
		45.8,
		24.6,
		4
	],
	[
		86,
		46.4,
		25,
		1
	],
	[
		3,
		50.6,
		28,
		5
	],
	[
		17,
		50.8,
		28,
		2
	],
	[
		66,
		51.6,
		28,
		6
	],
	[
		97,
		46,
		25,
		3
	],
	[
		-6,
		56.6,
		32.4,
		1
	],
	[
		10,
		58.4,
		33,
		4
	],
	[
		23,
		59.6,
		33.6,
		1
	],
	[
		70,
		59.4,
		33.4,
		2
	],
	[
		80,
		59,
		33,
		5
	],
	[
		108,
		46.2,
		25,
		0
	]
]);
const aManta$1 = (t) => {
	const at = t - T13P.chao;
	const ge = EM13.map(({ x, y: y0, h, r, l, k }) => {
		const pasma = de(t, .7, 1.1) * (1 - de(t, T13P.ombros - .2, T13P.ombros + .3));
		const d0 = T13P.ombros + .3 * hash(k, 4);
		const om = de(t, d0, d0 + .45);
		const v0 = T13P.vao + .95 * hash(k, 9) + (k > 10 ? .25 : 0);
		const s = Math.max(0, t - v0);
		const dir = -l;
		const vi = de(t, v0 - .12, v0 + .12);
		const an = s * (13 + 5 * hash(k, 3)) * mix(.4, 1, cl(s * 2.5));
		const xx = x + dir * an;
		const y = desvia(xx, y0);
		const pz = {
			...EM_PE,
			be: [-9, -5],
			bd: [9, 5],
			inc: l * mix(-3.4 * pasma, 2.4, om),
			cab: l * mix(-3, 13, om) + 1.5 * Math.sin(t * 1.1 + k)
		};
		const andar = passada$1(an, h, dir, k);
		const mao = k % 3 === 0 && om < .6 ? { [l > 0 ? "pegaD" : "pegaE"]: [
			x + l * .05 * h,
			y - .665 * h,
			l
		] } : {};
		return {
			y,
			i: [sombraA(xx, y, h), ...figura(xx, y + .012 * h * om, h * (1 + .012 * (1 - om)), mistura(pz, {
				...andar,
				cab: dir * 9
			}, cl(s * 5)), {
				...r,
				rosto: vi < .5 ? l : dir,
				yaw: l * mix(82, -84, vi),
				pasmo: .7 * pasma * (vi > 0 ? 0 : 1),
				vento: .3 * sopro$2(t, xx) + .3 * vi * l,
				...mao
			})]
		};
	});
	const po = at > 0 && at < .6 ? Array.from({ length: 12 }, (_, n) => {
		const a = n / 12 * 6.283;
		const r = 4.6 + 5 * (1 - Math.exp(-at * 6));
		return {
			f: roda(ELE13.x + Math.cos(a) * r, ELE13.y + Math.sin(a) * r * .2 - 2 * at, .7 + 2.2 * at, 8, .45 + 1.5 * at),
			k: .6 * (1 - at / .6),
			t: 1,
			v: true
		};
	}) : [];
	const mo = de(t, T13P.cai + .24, T13P.chao + .14);
	const atras = ge.filter((q) => q.y <= ELE13.y);
	const frente = ge.filter((q) => q.y > ELE13.y);
	const g = cenaA({
		t: t + 80,
		dado: 109,
		frase: {
			ws: HISTORIA4_PAREDE.fim,
			...FALA4
		},
		gente: atras
	});
	const sb = 1 - de(t, T13P.desfaz, T13P.desfaz + .9);
	g.push({
		i: [...sb > .05 ? [{
			f: roda(ELE13.x + .05 * ELE13.h, ELE13.y, .19 * ELE13.h * sb, 14, .032 * ELE13.h),
			k: .6,
			x: true
		}] : [], ...mo > 0 ? monte(ELE13.x, ELE13.y, 1.3, mo) : []],
		ferve: 0
	});
	if (t < 3.6) g.push({
		i: [],
		pix: giz13(t)
	});
	g.push({
		i: [...po, ...frente.sort((a, b) => a.y - b.y).flatMap((q) => q.i)],
		ferve: 2
	});
	return { g };
};
const T14P = {
	pega: .62,
	ergue: 1.1,
	dobra: 1.75,
	para: 2.2,
	olha: 2.4,
	sai: 2.95,
	camera: 3.6,
	chega: 5,
	fim: 8
};
const VAO14 = NA_PRACA([
	[
		-2,
		46.2,
		25,
		0
	],
	[
		92,
		46.4,
		25.4,
		6
	],
	[
		106,
		46.6,
		25.4,
		3
	],
	[
		12,
		50.6,
		28,
		5
	],
	[
		82,
		59,
		33,
		2
	]
]);
const ateAPalavra = (z, t) => {
	const X0 = 14.35;
	const u = FALA4.u * (15.4 / FALA4.u) ** z;
	const k = u / FALA4.u;
	const vai = suave(cl(z * 1.35));
	const cx = mix(X0, 60, vai);
	const cy = mix(FALA4.y, 25, vai);
	const fr = {
		ws: HISTORIA4_PAREDE.fim,
		x: cx - onde(HISTORIA4_PAREDE.fim, 1).x[0] * u,
		y: cy,
		u
	};
	if (z <= 0) return { g: cenaA({
		t: t + 100,
		dado: 109,
		frase: fr
	}) };
	const cam = (g) => ({
		...g,
		esc: [
			k,
			X0,
			FALA4.y
		],
		dx: cx - X0,
		dy: cy - FALA4.y
	});
	return { g: [
		{
			i: ceu(t + 100, {
				ate: 40,
				esc: 1.1,
				anda: .3
			}),
			ferve: 3
		},
		...k < 2.2 ? cidadeA(false).map(cam) : [],
		...muroA().map(cam),
		...k < 3 ? [{
			i: chaoA(),
			ferve: 0
		}, {
			i: mesaA(109),
			ferve: 0
		}].map(cam) : [],
		{
			i: [],
			pix: frase(fr)
		}
	] };
};
const aPracaVazia = () => ateAPalavra(0, T14P.fim);
const aPalavraEncolhe = (e) => ateAPalavra(suave((e - .42) / .58), T14P.fim);
const aPalavraQueFica = (t) => {
	const z = t < T14P.camera ? 0 : t < T14P.chega ? .78 * suave((t - T14P.camera) / (T14P.chega - T14P.camera)) : .78 + .22 * (1 - (1 - cl((t - T14P.chega) / (T14P.fim - T14P.chega - .3))) ** 1.7);
	if (z > 0) return ateAPalavra(z, t);
	const fr = {
		ws: HISTORIA4_PAREDE.fim,
		...FALA4
	};
	const h = 34;
	const y = 55.4;
	const mx = ELE13.x;
	const x1 = mx + 5.2;
	const x2 = 23;
	const ab = Math.sin(cl(t / T14P.ergue) * Math.PI) ** .7;
	const and = de(t, T14P.ergue, T14P.ergue + .2) * (1 - de(t, T14P.para - .15, T14P.para));
	const a1 = mix(x1, x2, cl((t - T14P.ergue) / (T14P.para - T14P.ergue)));
	const foge = Math.max(0, t - T14P.sai);
	const x = a1 - 50 * foge * mix(.5, 1, cl(foge * 3));
	const cor = de(t, T14P.sai - .05, T14P.sai + .12);
	const ol = de(t, T14P.olha - .12, T14P.olha + .24) * (1 - de(t, T14P.sai - .1, T14P.sai + .14));
	const pt = de(t, T14P.olha + .2, T14P.olha + .5);
	const agacha = {
		le: [36, -44],
		ld: [58, -26],
		be: [0, 0],
		bd: [0, 0],
		inc: 33,
		cab: 8
	};
	const pz = mistura(mistura({
		...EM_PE,
		inc: -1 + 2.5 * ol,
		cab: 3 * ol
	}, espelho(agacha), ab), {
		...passada$1(x1 - x, h, -1),
		cab: 0
	}, Math.max(and, cor));
	if (cor > 0) pz.inc = -9 * cor;
	const pega = t > T14P.pega;
	const db = de(t, T14P.ergue - .1, T14P.dobra);
	const peito = [x - .135 * h, y - .56 * h];
	const mz = pega ? [mix(mx, peito[0], de(t, T14P.pega, T14P.ergue)), mix(52.4, peito[1], de(t, T14P.pega, T14P.ergue))] : [mx + .6, ELE13.y - 1.2];
	const pano = [];
	if (pega) {
		const ab0 = de(t, T14P.pega - .2, T14P.ergue);
		const H = mix(12.5, 8.2, db) * ab0;
		const w = mix(5.4, 2.5, db);
		const bal = 1.3 * (1 - .6 * db) * Math.sin(t * 6) - 1.2 * cor;
		const aba = (x0, x1, l, f0) => {
			const n = 9;
			const em = (u, v) => [mz[0] + mix(x0, x1, u) + bal * v * v + .5 * v * Math.sin(u * 9 + f0 + t * 2), mz[1] - .9 + .9 * Math.abs(u - .5) * (1 - v) * (1 - db) + (l + .7 * Math.sin(u * 7 + f0) * (1 - .5 * db)) * v];
			const f = [...Array.from({ length: 10 }, (_, k) => em(k / n, 0)), ...Array.from({ length: 10 }, (_, k) => em(1 - k / n, 1))];
			const m = [mz[0] + (x0 + x1) / 2 + bal * .3, mz[1] + l / 2];
			pano.push({
				f: f.map(([a, b]) => [a + Math.sign(a - m[0]) * .5, b + Math.sign(b - m[1]) * .5]),
				k: 0
			}, {
				f,
				k: .98,
				t: 1
			});
			if (db < .5) for (const v of [
				.2,
				.38,
				.56,
				.74
			]) pano.push({
				p: Array.from({ length: 8 }, (_, k) => em(k / 7, v)),
				apaga: true,
				e: .55
			});
			else for (const u of [
				.24,
				.5,
				.76
			]) pano.push({
				p: [
					.12,
					.4,
					.7,
					.97
				].map((v) => em(u, v)),
				apaga: true,
				e: .42
			});
			for (let k = 0; k <= n; k++) {
				const a = em(k / n, 1);
				pano.push({
					p: [a, [a[0] + .15 * bal, a[1] + .9]],
					fino: true,
					t: 1
				});
			}
		};
		if (H > .6) {
			if (db >= .5) aba(-w * .55, w * 1.25, H * .72, 2);
			aba(-w, w, H, 0);
		}
	}
	const md = [
		mz[0] + 1.4,
		mz[1] + .4,
		1
	];
	const me = pt > 0 ? [
		mix(mz[0] - .5, x - .045 * h, pt),
		mix(mz[1] + 1.6, y - .675 * h, pt),
		-1
	] : [
		mz[0] - .4,
		mz[1] + (pega ? 1.4 : 1),
		-1
	];
	const yaw = -mix(80, 152, ol);
	const ela = figura(x, y, h, pz, {
		...DA_TRANCA,
		rosto: -1,
		yaw: ab > .5 ? -84 : yaw,
		cotovelo: true,
		vento: .3 * sopro$2(t, x) + .6 * cor,
		pegaD: md,
		pegaE: me
	});
	const ge = VAO14.map(({ x: a, y: b0, h: H, r, l, k: n }) => {
		const dir = -l;
		const xx = a + dir * 15 * t;
		const b = desvia(xx, b0);
		return {
			y: b,
			i: xx < -14 || xx > 134 ? [] : [sombraA(xx, b, H), ...figura(xx, b, H, {
				...passada$1(15 * t, H, dir, n),
				cab: dir * 9
			}, {
				...r,
				rosto: dir,
				vento: .3 * sopro$2(t, xx) - .3 * dir
			})]
		};
	});
	ge.push({
		y,
		i: [
			sombraA(x, y, h),
			...pega ? [] : monte(mx, ELE13.y, 1.3, 1),
			...ela,
			...pano,
			...pega ? figura(x, y, h, pz, {
				...DA_TRANCA,
				rosto: -1,
				yaw: -80,
				cotovelo: true,
				soBracos: true,
				pegaD: md,
				pegaE: me
			}) : []
		]
	});
	return { g: cenaA({
		t: t + 100,
		dado: 109,
		frase: fr,
		gente: ge
	}) };
};
const T0P = {
	risca: .35,
	chega: .8,
	ponto: 1.45
};
const oPontoEmCima = (t) => {
	const u = 10;
	const lim = 48 + 28 * de(t, T0P.risca - .05, T0P.chega);
	const base = frase({
		ws: ["ele", "boato"],
		x: 60 - onde(["ele", "boato"], u).x[1],
		y: 35,
		u,
		so: [1, 1],
		sem: t < T0P.ponto ? { 1: [1] } : void 0
	});
	const g = t < T0P.risca ? [] : [{
		i: [],
		pix: (X, Y, Q) => (X - Q.bx) / Q.sc > lim ? -9 : base(X, Y, Q)
	}];
	g.push({ i: [
		...poDeGiz(50, 36, t - T0P.risca, {
			n: 8,
			w: 1.2,
			ate: () => 49,
			sd: 3
		}),
		...poDeGiz(70, 36, t - T0P.chega, {
			n: 8,
			w: 1.2,
			ate: () => 49,
			sd: 5
		}),
		...poDeGiz(60, 27, t - T0P.ponto, {
			n: 16,
			w: 2,
			ate: () => 49,
			sd: 8
		}),
		...baque(60, 25, t - T0P.ponto, 3.4, .5)
	] });
	return { g };
};
// src/ui/conto/perguntar5.ts
const S = 6.3;
const M = mesaDe(S, [57, 34.2]);
const PE2 = 27.5;
const U2 = 6.9;
const Y2 = 11.8;
const X2 = 68.5;
const fundo2 = () => {
	const ch = [
		{
			f: [
				[-8, PE2],
				[128, PE2],
				[128, 64],
				[-8, 64]
			],
			k: 0
		},
		{
			f: [
				[-8, PE2],
				[128, PE2],
				[128, 64],
				[-8, 64]
			],
			k: .17,
			t: 5
		},
		{
			f: [
				[-8, PE2],
				[128, PE2],
				[128, 29.1],
				[-8, 29.1]
			],
			k: .7,
			x: true
		}
	];
	for (let k = -4; k < 18; k++) ch.push({
		p: [[k * 9, PE2], [60 + (k * 9 - 60) * 2, 64]],
		fino: true,
		t: 5
	});
	for (const y of [
		30,
		34,
		40,
		49
	]) ch.push({
		p: [[-8, y], [128, y]],
		fino: true,
		t: 5
	});
	for (let k = 0; k < 18; k++) {
		const x = -6 + hash(k, 5) * 132;
		for (const l of [
			-1.2,
			-.2,
			.8
		]) ch.push({
			p: [[x, 27.8], [x + l, 26.4 - 1.6 * hash(k, l * 10 + 20)]],
			fino: true,
			t: 1
		});
	}
	return [{
		i: muro$1({
			x0: -12,
			x1: 132,
			y0: -16,
			y1: PE2,
			sd: 23,
			falhas: [
				[
					8,
					5,
					3.8
				],
				[
					116,
					21,
					3.8
				],
				[
					86,
					25.4,
					2
				]
			],
			apagadas: [[
				24,
				12,
				26,
				8
			], [
				108,
				6,
				20,
				8
			]]
		}),
		ferve: 0
	}, {
		i: ch,
		ferve: 0
	}];
};
const marca2 = (ws, p) => {
	const o = onde(ws, U2).x;
	const n = o.length - 1;
	return frase({
		ws,
		x: X2 - o[n],
		y: Y2,
		u: U2,
		so: [n, n],
		sem: { [n]: ws[ws.length - 1] === "boato" ? [1] : [4] },
		soltos: { [n]: [p] }
	});
};
const T2Q = {
	quina: 1.2,
	para: 2.4
};
const PO = -.8;
const oDadoCai = (t) => {
	const { at, beira } = M;
	const { quina: Q, para: P } = T2Q;
	const deitado = gz(-90);
	let W;
	let x;
	let y = 1;
	let psi = 0;
	if (t < .78) {
		const u = 1 - (1 - t / .78) ** 1.5;
		const th = -270 * (1 - u);
		W = junta$1(gz(th), junta$1(gy(-90), deitado));
		x = 3.6 + 8.4 * (1 - u);
		const r = (th % 90 + 90) % 90;
		y = Math.SQRT1_2 * 2 * Math.cos((r - 45) * (Math.PI / 180));
	} else if (t < 1.02) {
		const u = suave((t - .78) / .24);
		W = junta$1(gy(-90 * (1 - u)), deitado);
		x = mix(3.6, 1.2, u);
	} else {
		if (t < Q) psi = 49 * Math.sin((t - 1.02) / (Q - 1.02) * Math.PI / 2);
		else if (t < 2.16) {
			const s = t - Q;
			psi = 45 + 4.8 * Math.cos(s * 8.4) * Math.exp(-s * 1.15) + .7 * Math.sin(s * 23);
		} else if (t < P) psi = 45 + 45 * ((t - 2.16) / (P - 2.16)) ** 2.1;
		else psi = 90 - 5 * Math.exp(-(t - P) * 9) * Math.abs(Math.sin((t - P) * 22));
		W = junta$1(gz(psi), deitado);
		const a = (45 - psi) * Math.PI / 180;
		x = .2 + Math.SQRT2 * Math.sin(a);
		y = Math.SQRT2 * Math.cos(a);
	}
	const [dx, dy] = at(x, y, 0);
	const b = t - P;
	const lg = 1.02 + .4 * Math.abs(Math.sin(psi * Math.PI / 90));
	const alt = Math.max(0, y - 1);
	const so = {
		f: [
			[x - lg, 1.05],
			[x + lg, 1.05],
			[x + lg + 1.8 + alt, .45],
			[x + lg + 1.8 + alt, -1.3],
			[x + lg, -1.1],
			[x - lg, -1.1]
		].map(([p, q]) => at(p, 0, q)),
		k: .85,
		x: true
	};
	const tre = de(t, Q, Q + .3) * (t < 2.16 ? 1 : 0);
	const u = cl((t - 2.16) / (P - 2.16));
	const cai = u ** 2.1 - (b > 0 ? .08 * Math.exp(-b * 10) * Math.abs(Math.sin(b * 21)) : 0);
	const ponto = {
		a: .05 * tre * Math.sin(t * 41),
		b: -1 + cai + .03 * tre * Math.sin(t * 53),
		grande: true,
		rasto: [
			0,
			-1,
			u
		]
	};
	const segue = cl((dx - 57) / 50, 0, 1);
	const bal = t > Q && t < 2.16 ? (psi - 45) / 5 : 0;
	const feito = de(b, .1, .5);
	const h = 74;
	const xe = 30.5;
	const he = figura(xe, beira(xe) - 22.9 + h, h, {
		...EM_PE,
		inc: 2 + 2 * bal - 2 * feito,
		cab: 3 + 4 * bal
	}, {
		...ELE,
		rosto: 0,
		yaw: mix(34 + 26 * segue, 40, feito),
		sobe: -.6 - .25 * feito,
		semPiscar: t < 3.4,
		serio: true,
		pasmo: t > Q ? .5 * (1 - .3 * feito) : .3,
		olhar: [.7, .8],
		vento: .3 * sopro$2(t, xe),
		cotovelo: true,
		pegaE: [
			29.3 + .4 * bal,
			beira(xe) - 5.4,
			-1
		],
		cotE: [xe - .17 * h, beira(xe) + 1.5],
		pegaD: [
			32.9 + .4 * bal,
			beira(xe) - 5,
			1
		],
		cotD: [42.71, beira(xe) + 3.5]
	});
	const xa = 103;
	const H = 72;
	const ba = beira(xa) - 28.4;
	const cr = de(b, .25, .7);
	const el = figura(xa, ba + H, H, {
		...EM_PE,
		inc: -4 - 1.5 * bal + 3 * cr,
		cab: -5 - 3 * bal + 2 * cr
	}, {
		...DONA,
		rosto: -1,
		yaw: -mix(66 - 10 * segue, 70, cr),
		serio: true,
		semPiscar: t < 3.2,
		vento: .3 * sopro$2(t, xa),
		cotovelo: true,
		pegaE: [
			108,
			ba + .42 * H,
			-1
		],
		pegaD: [
			98.4,
			ba + .435 * H,
			1
		]
	});
	const po = [];
	for (const [t0, f] of [[P, 1], [1.02, .35]]) {
		const s = t - t0;
		if (s < 0 || s > .55) continue;
		for (let n = 0; n < 12; n++) {
			const a = n / 12 * 6.2832;
			const r = 1.35 + (1 - Math.exp(-s * 7)) * 1.25 * f;
			const p = at(x + Math.cos(a) * r, .12 + .25 * s, Math.sin(a) * r);
			po.push({
				f: roda(p[0], p[1], (.6 + 1.4 * s) * f + .2, 8, (.45 + .9 * s) * f + .15),
				k: .55 * (1 - s / .55),
				t: 1,
				v: true
			});
		}
	}
	const corre = t < .8 ? Array.from({ length: 5 }, (_, n) => ({
		p: [at(x + 1.6 + n * .3, .5 + n * .35, .6 - n * .3), at(x + 3.4 + n * .5, .5 + n * .35, .6 - n * .3)],
		fino: n % 2 === 0,
		t: 1
	})) : [];
	const chao = (a) => 28.1 + 1.2 * hash(Math.round(a * 7), 3);
	const g = [
		{
			i: [],
			pix: congela("4-2", fundo2)
		},
		{
			i: [],
			pix: marca2([
				"ele",
				"pegar",
				"livro",
				"conf"
			], ponto)
		},
		{ i: [...poDeGiz(X2, 13.3, b, {
			n: 70,
			w: 3,
			ate: chao,
			sd: 71,
			g: 22
		}), ...baque(X2, Y2, b, 2.7)] },
		{
			i: [...he, ...el],
			ferve: 3
		},
		{
			i: [],
			pix: congela("4-2m", () => [{
				i: M.laje(0, false),
				ferve: 0,
				treme: .05
			}])
		},
		{
			i: [so],
			ferve: 0
		},
		{ i: po },
		{ i: corre },
		{
			i: [...t > 1.02 && t > P ? [M.roda(x)] : [], ...dado(dx, dy, S, junta$1(V12, W))],
			ferve: 3,
			treme: .1
		}
	];
	const sa = b > 0 && b < .3 ? .5 * Math.exp(-b * 12) * Math.sin(b * 70) : 0;
	if (sa) for (const q of g) q.dy = sa;
	return {
		dia: 1,
		g
	};
};
const oDadoEspera = (t) => {
	const [dx, dy] = M.at(PO, 1, 0);
	return { g: [
		{
			i: [],
			pix: congela("4-2", fundo2)
		},
		{
			i: [],
			pix: marca2(HISTORIA4_PAREDE.casa, {
				a: 0,
				b: -1,
				grande: true
			})
		},
		{
			i: [],
			pix: congela("4-6m", () => [{
				i: [...M.laje(0, false), {
					f: [
						[-1.82, 1.05],
						[.21999999999999997, 1.05],
						[2.0199999999999996, .45],
						[2.0199999999999996, -1.3],
						[.21999999999999997, -1.1]
					].map(([a, b]) => M.at(a, 0, b)),
					k: .85,
					x: true
				}],
				ferve: 0,
				treme: .05
			}])
		},
		{
			i: [M.roda(PO), ...dado(dx, dy, S, V12)],
			ferve: 0,
			treme: .08
		},
		{ i: graosNoAr(t, 26, .9, 6) }
	] };
};
// src/ui/conto/perguntar6.ts
const RP = [
	FILA$1[1],
	FILA$1[7],
	FILA$1[6],
	FILA$1[5],
	FILA$1[2],
	FILA$1[3],
	FILA$1[8]
];
const T7P = {
	treme: .35,
	parte: 1.12,
	toca: 1.4,
	toca2: 1.5,
	olham: 1.95,
	viram: 3.2
};
const U7 = 6.1;
const P7 = onde(HISTORIA4_PAREDE.pergunta, U7);
const X7 = 60 - P7.w / 2;
const Y7 = 15.6;
const CABECAS = [
	{
		x: 6,
		y: 30.6,
		h: 52,
		r: RP[3],
		v: .95,
		o: 1,
		a: .2
	},
	{
		x: 27,
		y: 29.8,
		h: 53,
		r: RP[0],
		v: 1.3,
		o: -1,
		a: .32
	},
	{
		x: 47,
		y: 30.8,
		h: 52,
		r: RP[6],
		v: .55,
		o: 1,
		a: .05
	},
	{
		x: 68,
		y: 30.2,
		h: 52,
		r: RP[1],
		v: .42,
		o: -1,
		a: .16
	},
	{
		x: 89,
		y: 30,
		h: 53,
		r: RP[2],
		v: .2,
		o: -1,
		a: .3
	},
	{
		x: 110,
		y: 30.8,
		h: 52,
		r: RP[5],
		v: .7,
		o: 1,
		a: .12
	},
	{
		x: 15,
		y: 36.4,
		h: 78,
		r: {
			...FILA$1[3],
			cheio: .42
		},
		v: 1.12,
		o: 1,
		a: .1
	},
	{
		x: 39,
		y: 37.4,
		h: 75,
		r: DA_TRANCA,
		v: .8,
		o: -1,
		a: 0
	},
	{
		x: 80,
		y: 36.2,
		h: 78,
		r: {
			...FILA$1[6],
			cheio: .36
		},
		v: 0,
		o: 1,
		a: .08
	},
	{
		x: 105,
		y: 37.6,
		h: 75,
		r: {
			...FILA$1[2],
			cheio: .5
		},
		v: .33,
		o: -1,
		a: .02
	}
];
const parede7 = () => [{
	i: muro$1({
		x0: -12,
		x1: 132,
		y0: -4.5,
		y1: 66,
		sd: 61,
		dentes: true,
		falhas: [[
			118,
			32,
			4
		], [
			4,
			44,
			3
		]],
		apagadas: [[
			60,
			30,
			60,
			8
		]],
		limpo: [-20, 140]
	}),
	ferve: 0
}, {
	i: capa(-12, 132, -4.5, 3, 31),
	ferve: 0
}];
const aMarcaNova = (t) => {
	const tr = de(t, T7P.treme, T7P.parte) * (t < T7P.parte ? 1 : 0);
	const m = P7.x.length - 1;
	const lado = (l, chega) => {
		const u = cl((t - T7P.parte) / (chega - T7P.parte));
		const s = t - chega;
		return {
			a: l * (u ** 1.7 + (s > 0 ? .06 * Math.exp(-s * 10) * Math.sin(s * 34) : 0) + .13 * tr * (.5 + .5 * Math.sin(t * 37))) + .05 * tr * Math.sin(t * 47),
			b: -1 - .22 * Math.sin(u * Math.PI) + .03 * tr * Math.sin(t * 59),
			grande: true,
			rasto: [
				0,
				-1,
				u * (1 - .4 * de(t, 2, 4))
			]
		};
	};
	const pts = [lado(-1, T7P.toca), lado(1, T7P.toca2)];
	const g = [{
		i: [],
		pix: congela("4-7", parede7)
	}, {
		i: [],
		pix: frase({
			ws: HISTORIA4_PAREDE.pergunta,
			x: X7,
			y: Y7,
			u: U7,
			sem: { [m]: [0, 2] },
			soltos: { [m]: pts }
		})
	}];
	const XM = X7 + P7.x[m];
	const chao = () => 70;
	g.push({ i: [
		...poDeGiz(XM, 11.1, t - T7P.parte, {
			n: 30,
			w: 1.8,
			ate: chao,
			sd: 15
		}),
		...poDeGiz(XM - U7, 11.1, t - T7P.toca, {
			n: 22,
			w: 1.8,
			ate: chao,
			sd: 25
		}),
		...poDeGiz(XM + U7, 11.1, t - T7P.toca2, {
			n: 22,
			w: 1.8,
			ate: chao,
			sd: 35
		}),
		...baque(XM - U7, 9.5, t - T7P.toca, 2.3, .7),
		...baque(XM + U7, 9.5, t - T7P.toca2, 2.3, .7)
	] });
	const um = (q, n) => {
		const v0 = T7P.viram + q.v;
		const vi = de(t, v0, v0 + .46);
		const o0 = T7P.olham + q.a;
		const ol = de(t, o0, o0 + .3) * (1 - 2 * de(t, o0 + .62 + q.a, o0 + .98 + q.a) * (n % 2) - de(t, o0 + .62 + q.a, o0 + .95 + q.a) * (1 - n % 2));
		const susto = Math.exp(-(((t - T7P.toca - .08 - q.a * .5) / .16) ** 2));
		const yaw = mix(180 - 82 * q.o * ol, 80, vi);
		const yn = yaw > 180 ? yaw - 360 : yaw;
		const corpo = vi > .62 ? 1 : 2;
		const pes = q.y + .972 * q.h;
		return figura(q.x + 1.2 * vi, pes + .25 * susto, q.h, {
			...EM_PE,
			be: [-11, -5],
			bd: [11, 5],
			inc: -1.6 * q.o * ol + .5 * Math.sin(t * 1.1 + n) + (corpo === 1 ? -2 : 0),
			cab: 3 * q.o * ol + (corpo === 1 ? -7 : 0) + 2 * susto
		}, {
			...q.r,
			rosto: corpo,
			yaw: yn,
			vento: .3 * sopro$2(t, q.x)
		});
	};
	g.push({
		i: CABECAS.slice(0, 6).flatMap(um),
		ferve: 3
	}, {
		i: CABECAS.slice(6).flatMap((q, n) => um(q, n + 6)),
		ferve: 3
	});
	return { g };
};
const T8P = {
	folha: .7,
	po: 3.4,
	passo: 4.05
};
const CAM8 = {
	p: [
		-.4,
		5.6,
		5
	],
	yaw: 2,
	pitch: -4.5,
	f: 62
};
const cidade8 = () => cidade3d(300, CAM8, -99, {
	dano: 1,
	so: true,
	semMesa: true,
	semFumaca: true,
	sinoQuieto: true
});
let CANTO8 = null;
const GENTE8 = [
	[
		33,
		34.6,
		11,
		2
	],
	[
		43,
		33.8,
		10.4,
		0
	],
	[
		55,
		34.2,
		10.8,
		5
	],
	[
		65,
		33.6,
		10.4,
		1
	],
	[
		77,
		34.4,
		11,
		3
	],
	[
		24,
		39,
		16,
		4
	],
	[
		37,
		38.4,
		15.4,
		6
	],
	[
		49,
		39.4,
		16,
		3
	],
	[
		71,
		39,
		16,
		0
	],
	[
		83,
		38.4,
		15.6,
		2
	],
	[
		95,
		39.4,
		16.4,
		5
	],
	[
		12,
		46.6,
		24,
		1
	],
	[
		29,
		47.4,
		25,
		5
	],
	[
		46,
		46.8,
		24,
		2
	],
	[
		75,
		47.2,
		25,
		6
	],
	[
		92,
		46.8,
		24,
		4
	],
	[
		109,
		47.6,
		25,
		0
	]
];
const perguntarAUmaPedra = (t) => {
	if (!CANTO8) CANTO8 = cidade8().L.ponto(pontoCasa(0, 0, .53 * DADO.s));
	const c = CANTO8;
	const g = [{
		i: [...ceu(t + 30, {
			ate: 40,
			esc: 1.2,
			anda: .25
		}), ...nuvens(t + 110)],
		ferve: 3
	}, {
		i: [],
		pix: congela("4-8", () => cidade8().cena.g.slice(1))
	}];
	const s = t - T8P.po;
	const po = [];
	if (s > 0) for (let k = 0; k < 90; k++) {
		const v = s - .017 * k * (1 + .3 * hash(k, 1));
		if (v < 0) continue;
		const y = c.y - .3 + 3.4 * v + 4.2 * v * v;
		if (y > c.y + 7 + 5 * hash(k, 2)) continue;
		const x = c.x + 1 * cl((y - c.y) / 2) + .12 * Math.sin(y * .9) + (hash(k, 3) - .5) * (.35 + 2.6 * cl((y - c.y - 2) / 9));
		if (hash(k, 6) > .6 * cl((y - c.y) / 11)) po.push({
			dot: [
				x,
				y,
				.22 + .2 * hash(k, 4)
			],
			t: k % 3 ? 3 : 9
		});
	}
	g.push({ i: po });
	const ge = GENTE8.map(([x, y, h, r], k) => figura(x, y, h, {
		...EM_PE,
		be: [-9, -4],
		bd: [9, 4],
		inc: .5 * Math.sin(t * .9 + k),
		cab: -1 + 1.5 * Math.sin(t * .7 + k * 2)
	}, {
		...RP[r],
		rosto: 2,
		vento: .5 * sopro$2(t, x)
	}));
	g.push({
		i: [],
		pix: camada("4-8g", Math.floor(t * 6 + 1e-6), () => [{
			i: ge.slice(0, 11).flat(),
			ferve: 3
		}])
	}, {
		i: ge.slice(11).flat(),
		ferve: 3
	});
	const bk = de(t, T8P.passo, T8P.passo + .42);
	const pas = Math.sin(bk * Math.PI);
	const hb = 36;
	const fr = [
		[
			20,
			55.4,
			38,
			{
				...FILA$1[6],
				cheio: .36
			},
			0
		],
		[
			86,
			52.4,
			hb,
			FILA$1[3],
			1
		],
		[
			44,
			55,
			37,
			DA_TRANCA,
			0
		],
		[
			104,
			55.8,
			39,
			RP[1],
			0
		],
		[
			2,
			55.8,
			38.4,
			RP[2],
			0
		]
	].flatMap(([x, y, h, r, quem], k) => {
		const b = quem ? bk : 0;
		return [{
			f: roda(x + 1.5, y + 4 * b, .2 * h, 14, .03 * h),
			k: .5,
			x: true
		}, ...figura(x, y + 3 * b - .8 * (quem ? pas : 0), h * (1 + .075 * b), {
			...EM_PE,
			ld: quem ? [6 + 16 * pas, 3 - 26 * pas] : [6, 3],
			be: [-10 - 8 * b, -5 - 12 * b],
			bd: [10 + 9 * b, 5 + 14 * b],
			inc: (quem ? 4 * pas : 0) + .6 * Math.sin(t * .8 + k),
			cab: 1.5 * Math.sin(t * .6 + k)
		}, {
			...r,
			rosto: 2,
			vento: .5 * sopro$2(t, x),
			...r === DA_TRANCA ? { pegaD: [
				x + .17 * h,
				y - .4 * h,
				1
			] } : {}
		})];
	});
	const hc = 24;
	const xc = 55;
	g.push({
		i: [...fr.slice(0), ...figura(xc, 55, hc, {
			...EM_PE,
			inc: .6 * Math.sin(t * 1.3),
			cab: 2 * Math.sin(t * .9) - 4
		}, {
			...A_CRIANCA,
			rosto: 2,
			vento: .5 * sopro$2(t, xc),
			pegaE: [
				50.69,
				40.2,
				-1
			]
		})],
		ferve: 3
	});
	const f = (t - T8P.folha) / 3.1;
	if (f > 0 && f < 1.05) {
		const x = mix(-8, 130, f);
		const y = 45 - 6 * Math.abs(Math.sin(f * 11)) * (.5 + .5 * Math.sin(f * 5)) + 2 * Math.sin(f * 3);
		const a = f * 26;
		const w = 2.3;
		const em = (p, q) => [x + (p * Math.cos(a) - q * Math.sin(a)) * w, y + (p * Math.sin(a) + q * Math.cos(a)) * w * .7];
		const p = [
			em(-1, 0),
			em(-.3, -.55),
			em(.5, -.4),
			em(1.1, 0),
			em(.5, .45),
			em(-.3, .5)
		];
		g.push({ i: [
			{
				f: p.map(([u, v]) => [x + (u - x) * 1.4, y + (v - y) * 1.5]),
				k: 0
			},
			{
				f: p,
				k: 1,
				t: 3
			},
			{
				p: [em(-.8, 0), em(.9, 0)],
				apaga: true,
				fino: true
			},
			{
				p: [em(-1, 0), em(-1.7, .2)],
				fino: true,
				t: 3
			}
		] });
	}
	g.push({ i: graosNoAr(t, 22, 14, 12) });
	return { g };
};
const T10P = {
	le: .75,
	fila: .5,
	abre: .95,
	ve: 3.3,
	anda: 3.75
};
const HOR = 7.2;
const pe10 = (h) => HOR + 1.3 * h;
const FILAS = (() => {
	const o = [];
	[
		[36.5, [
			3,
			25,
			46,
			75,
			95,
			117
		]],
		[29, [
			-4,
			14,
			32,
			50,
			69,
			87,
			105,
			124
		]],
		[23.5, [
			4,
			19,
			35,
			48,
			60,
			73,
			88,
			102,
			116
		]],
		[19.6, [
			-2,
			11,
			24,
			37,
			47,
			57,
			67,
			78,
			90,
			103,
			116
		]]
	].forEach(([h, xs], f) => xs.forEach((x, n) => {
		const k = f * 20 + n;
		o.push({
			x: x + 2.4 * (hash(k, 1) - .5),
			h: h * (1 + .07 * (hash(k, 2) - .5)),
			r: RP[(n * 3 + f * 2) % RP.length],
			f,
			s: x < 60 ? -1 : 1,
			k
		});
	}));
	o[1].r = DA_TRANCA;
	return o;
})();
const chao10 = () => {
	const g = cidade3d(260, {
		p: [
			-.9,
			4.6,
			-3
		],
		yaw: 0,
		pitch: -17,
		f: 62
	}, -99, {
		so: true,
		semMesa: true,
		casa: () => [],
		semFumaca: true,
		sinoQuieto: true
	}).cena.g.slice(1);
	for (const q of g) q.i = q.i.filter((v) => !(v.t === 6 && "f" in v && v.f.some((a) => a[1] > 26)));
	g.push({
		i: [{
			f: [
				[-8, 34],
				[47, 34],
				[29, 64],
				[-8, 64]
			],
			k: 0
		}, ...[
			40,
			47,
			55
		].map((y) => ({
			p: [[-8, y], [mix(43, 34, (y - 40) / 15), y]],
			fino: true,
			t: 5
		}))],
		ferve: 0
	});
	return g;
};
const oCaminhoAberto = (t) => {
	const g = [{
		i: [...ceu(t + 45, {
			ate: 30,
			esc: 1.2,
			anda: .3
		}), ...nuvens(t + 140)],
		ferve: 3
	}, {
		i: [],
		pix: congela("4-10", chao10)
	}];
	const um = (q) => {
		const at = .3 * hash(q.k, 4);
		const l0 = T10P.le + q.f * T10P.fila + at * .6;
		const m = de(t, l0, l0 + .32);
		const a0 = T10P.abre + .12 + q.f * T10P.fila + at;
		const u = cl((t - a0) / .95);
		const w = u < .5 ? suave(u * 2) * .55 : .55 + .45 * suave(u * 2 - 1);
		const d = Math.abs(q.x - 60);
		const x1 = 60 + q.s * Math.max(d + 2, .5 * q.h + .66 * d + (q.f ? 3 : 4));
		const x = mix(q.x, x1, w);
		const h = q.h * (1 - .05 * w);
		const ps = u > 0 && u < 1 ? Math.sin(u * 2 * Math.PI) : 0;
		const y = pe10(h) - .012 * h * Math.abs(ps);
		const l = q.s;
		const mao = q.k % 5 === 3 ? { pegaD: [
			x + .012 * h,
			y - .815 * h,
			1
		] } : q.k % 2 ? { pegaE: [
			x + .02 * h,
			y - .66 * h,
			-1
		] } : { pegaD: [
			x - .02 * h,
			y - .66 * h,
			1
		] };
		const es = de(t, a0 + 1, a0 + 1.4);
		return figura(x, y, h, {
			...EM_PE,
			le: [-6 + 9 * Math.max(0, ps) * l, -2 - 16 * Math.max(0, ps)],
			ld: [6 + 9 * Math.max(0, -ps) * l, 3 - 16 * Math.max(0, -ps)],
			inc: l * (4.5 * Math.sin(u * Math.PI)) + .6 * Math.sin(t * 1.1 + q.k),
			cab: -l * 3 * Math.sin(u * Math.PI) + 3 * (hash(q.k, 7) - .5)
		}, {
			...q.r,
			rosto: 0,
			yaw: -l * 40 * es,
			sobe: .4 * (1 - m * .4) - .5 * es,
			serio: true,
			pasmo: q.k % 3 === 0 ? .45 * m * (1 - es) : 0,
			vento: .3 * sopro$2(t, x),
			...m > .05 ? Object.fromEntries(Object.entries(mao).map(([c, v]) => [c, [
				mix(x + (c === "pegaE" ? -.14 : .14) * h, v[0], m),
				mix(y - .44 * h, v[1], m),
				v[2]
			]])) : {}
		});
	};
	const an = de(t, T10P.anda, T10P.anda + .35);
	const s = Math.max(0, t - T10P.anda);
	const vai = cl((s - .05) / 2.75) ** 1.12;
	const h = mix(17, 35, vai);
	const alegre = de(t, T10P.ve + .05, T10P.ve + .35);
	const estica = 1 - de(t, T10P.ve - .25, T10P.ve + .05);
	const fase = s * 8.2;
	const x = 60 + 1.6 * estica * Math.sin(t * 2.6) + .35 * an * Math.sin(fase);
	const y = pe10(h) - .018 * h * an * Math.abs(Math.sin(fase));
	const ds = andando(fase, .34);
	const pz = mistura({
		...EM_PE,
		inc: 5 * estica * Math.sin(t * 2.6),
		cab: 9 * estica * Math.sin(t * 2.6 + .6)
	}, {
		le: [ds.le[0] - 4, ds.le[1]],
		ld: [ds.ld[0] + 4, ds.ld[1]],
		be: [ds.be[0] * .8 - 11, ds.be[1] - 5],
		bd: [ds.bd[0] * .8 + 11, ds.bd[1] + 5],
		inc: 1.6 * Math.sin(fase),
		cab: 3 * Math.sin(fase * .5)
	}, an);
	const olha = de(t, T10P.ve - .1, T10P.ve + .12) * (1 - de(t, T10P.anda - .12, T10P.anda + .15));
	const ele = [{
		f: roda(x + .8, y, .19 * h, 14, .035 * h),
		k: .6,
		x: true
	}, ...figura(x, y, h, pz, {
		...DA_MANTA,
		rosto: 0,
		yaw: 38 * olha * Math.sin((t - T10P.ve) * 9),
		pontas: estica * (.75 + .25 * Math.sin(t * 5)),
		sobe: .3 * estica + .22 * alegre * (1 - olha),
		ri: .62 * alegre,
		dentes: true,
		vento: .3 * sopro$2(t, x)
	})];
	const da = (f) => FILAS.filter((q) => q.f === f).flatMap(um);
	const onde0 = h < 19.6 ? 3 : h < 23.5 ? 2 : h < 29 ? 1 : 0;
	if (onde0 === 3) g.push({
		i: ele,
		ferve: 3
	});
	g.push({
		i: [],
		pix: camada("4-10c", Math.floor(t * 6 + 1e-6), () => [{
			i: da(3),
			ferve: 3
		}])
	});
	if (onde0 === 2) g.push({
		i: ele,
		ferve: 3
	});
	g.push({
		i: [],
		pix: camada("4-10b", Math.floor(t * 6 + .5 + 1e-6), () => [{
			i: da(2),
			ferve: 3
		}])
	});
	if (onde0 === 1) g.push({
		i: ele,
		ferve: 3
	});
	g.push({
		i: da(1),
		ferve: 3
	});
	if (onde0 === 0) g.push({
		i: ele,
		ferve: 3
	});
	g.push({
		i: da(0),
		ferve: 3
	});
	return { g };
};
// src/ui/conto/contosvivos.ts
const monta = (linhas, lista, fim) => {
	let soma = 0;
	return {
		linhas,
		planos: lista.map((p) => {
			const ini = soma;
			soma += p.d;
			return {
				...p,
				f: (t, passo) => (HORA.t = ini + t, p.f(t, passo))
			};
		}),
		dur: soma,
		fim
	};
};
const LISTA1 = [
	{
		d: 5.5,
		f: ruaDeDia,
		ato: 0,
		leg: [0, 1.2],
		sons: [[0, "c1rua"]]
	},
	{
		d: 4,
		f: ultimoTijolo,
		ato: 0,
		leg: [
			0,
			0,
			2.2
		],
		sons: [[1.9, "c1tijolo"]]
	},
	{
		d: 4,
		f: jarroCai,
		ato: 0,
		sons: [[.7, "jarro"]]
	},
	{
		d: 5,
		f: naQuina,
		ato: 0,
		leg: [1, 2.8],
		sons: [
			[.25, "c1rola"],
			[1.2, "c1quina"],
			[2.3, "c1para"]
		]
	},
	{
		d: 4,
		f: consertam,
		ato: 0,
		leg: [
			1,
			0,
			2.4
		],
		sons: [[1.7, "c1encaixa"], [2.5, "c1riso"]]
	},
	{
		d: 4.5,
		f: celeiro,
		ato: 1,
		sons: [[.3, "c1porta"]]
	},
	{
		d: 5.5,
		f: partida,
		ato: 1,
		sons: [
			[.8, "balao"],
			[1.7, "balao"],
			[2, "c1murmurio"]
		]
	},
	{
		d: 4.5,
		f: pequenoDemais,
		ato: 1,
		sons: [[.3, "c1cacoGrande"], [1.9, "c1dadoMiudo"]]
	},
	{
		d: 8,
		f: tamanhoDoMorro,
		ato: 2,
		sons: [[4.3, "c1cala"], [5.9, "c1traco"]]
	},
	{
		d: 5.5,
		f: mesmaCorda,
		ato: 3,
		sons: [
			[.3, "c1corda"],
			[1.1, "c1arrasta"],
			[2.9, "c1corda"],
			[3.5, "c1arrasta"]
		]
	},
	{
		d: 7,
		f: osAnos,
		ato: 3,
		leg: [
			2,
			1,
			6.4
		],
		sons: [[.2, "c1martelos"]]
	},
	{
		d: 5.5,
		f: luzEntra,
		ato: 3,
		sons: [
			[.7, "c1batida"],
			[1.5, "c1batida"],
			[2.1, "c1pedraCai"],
			[2.5, "c1luz"],
			[3.2, "c1criancas"]
		]
	},
	{
		d: 5,
		f: cacoAoPe,
		ato: 4,
		leg: [3, .8],
		sons: [[.5, "c1caco"], [1.2, "vento"]]
	},
	{
		d: 6,
		f: aSombra$1,
		ato: 4,
		sons: [[.2, "c1criancas"], [4.6, "c1sombra"]]
	}
];
const LISTA2 = [
	{
		d: 4.5,
		f: aAgua,
		ato: 0,
		sons: [
			[0, "c2canal"],
			[2.8, "c2comporta"],
			[3.4, "c2pes"]
		]
	},
	{
		d: 4,
		f: seco,
		ato: 0,
		sons: [[0, "c2seca"]]
	},
	{
		d: 4.5,
		f: quebrada,
		ato: 1,
		leg: [0, .5],
		sons: [[.2, "c2passos"]]
	},
	{
		d: 4,
		f: elaPartiu,
		ato: 1,
		sons: [[.8, "c2eu"], [2, "c2pilar"]]
	},
	{
		d: 4,
		f: osDedos,
		ato: 1,
		sons: [
			[.6, "c2ele"],
			[1.4, "c2eles"],
			[2.2, "c2racha"]
		]
	},
	{
		d: 3.5,
		f: aSubida,
		ato: 2,
		sons: [[0, "c2sobem"]]
	},
	{
		d: 4,
		f: doisNos,
		ato: 2,
		sons: [
			[.4, "c2pano"],
			[1.7, "c2no"],
			[3.1, "c2dedo"]
		]
	},
	{
		d: 5.5,
		f: aTabua,
		ato: 2,
		leg: [
			1,
			.3,
			3.1
		],
		sons: [
			[0, "c2tabua"],
			[3.3, "c2aceno"],
			[3.8, "c2maos"]
		]
	},
	{
		d: 5.5,
		f: aTrava,
		ato: 3,
		sons: [
			[.1, "c2puxam"],
			[2.1, "c2trava"],
			[3, "c2quina"],
			[4, "c2cai"]
		]
	},
	{
		d: 5.5,
		f: oQuadroGira,
		ato: 3,
		sons: [
			[0, "c2dentro"],
			[.8, "c2boca"],
			[2.2, "c2boca"],
			[3.6, "c2boca"]
		]
	},
	{
		d: 5.5,
		f: aEspera,
		ato: 3,
		leg: [
			2,
			.8,
			5
		],
		sons: [[0, "c2espera"]]
	},
	{
		d: 5.5,
		f: aManha,
		ato: 3,
		leg: [3, 2.8],
		sons: [
			[0, "c2aurora"],
			[.6, "c2quina"],
			[2.3, "c2assenta"],
			[3, "c2passaros"]
		]
	},
	{
		d: 6.5,
		f: asCabecas,
		ato: 4,
		leg: [
			3,
			0,
			1.4
		],
		sons: [[1.8, "c2cabecas"], [3.6, "c2desce"]]
	},
	{
		d: 4,
		f: aguaVolta,
		ato: 4,
		sons: [[.6, "c2encaixa"], [1.4, "c2volta"]]
	},
	{
		d: 6,
		f: aColher,
		ato: 4,
		sons: [[0, "c2festa"], [2.6, "c2colher"]]
	},
	{
		d: 3.5,
		f: oPreto,
		ato: 4,
		sons: [[0, "c2longe"], [1.7, "c2preto"]]
	}
];
const LISTA3 = [
	{
		nr: 1,
		d: 5,
		f: oClarao,
		ato: 0,
		sons: [
			[0, "c3dorme"],
			[1.3, "c3clarao"],
			[2.6, "c3baque"],
			[3.05, "c3senta"]
		]
	},
	{
		nr: 2,
		d: 5.5,
		f: aPalavraVem,
		ato: 0,
		sons: [
			[1.75, "c3porta"],
			[2.6, "c3porta"],
			[3.4, "c3porta"],
			[4.35, "c3sai"]
		]
	},
	{
		nr: 3,
		d: 4.5,
		f: enchem,
		ato: 1,
		sons: [
			[.25, "c3mergulha"],
			[.75, "c3ergue"],
			[1, "c3mergulha"],
			[1.15, "c3poe"],
			[1.35, "c3ergue"],
			[1.6, "c3mergulha"],
			[1.7, "c3poe"],
			[1.85, "c3ergue"],
			[2.15, "c3poe"],
			[2.15, "c3mergulha"],
			[2.6, "c3puxa"],
			[3.4, "c3remendo"]
		]
	},
	{
		nr: 4,
		d: 6,
		f: aFila$1,
		ato: 1,
		leg: [0, 1.5],
		sons: [
			[0, "c3fila"],
			[.38, "c3passa"],
			[1.12, "c3passa"],
			[1.88, "c3passa"],
			[2.62, "c3passa"],
			[3.38, "c3passa"],
			[4.12, "c3passa"],
			[4.88, "c3passa"],
			[5.62, "c3passa"]
		]
	},
	{
		nr: 5,
		d: 4.5,
		f: aSubidaDosBaldes,
		ato: 1,
		sons: [[0, "c3sobem"]]
	},
	{
		nr: 6,
		d: 6.5,
		f: naoHaFogo,
		ato: 2,
		sons: [
			[2.6, "c3param"],
			[3.55, "c3passaro"],
			[5, "c3chao"],
			[5.25, "c3chao"],
			[5.5, "c3chao"],
			[5.75, "c3chao"]
		]
	},
	{
		nr: 7,
		d: 5.5,
		f: aPedraFria,
		ato: 2,
		sons: [
			[0, "c3vento"],
			[1.1, "c3encosta"],
			[1.3, "c3tira"],
			[2.2, "c3deixa"],
			[4.4, "c3palmas"]
		]
	},
	{
		nr: 8,
		d: 6.5,
		f: aMaoNaLuz,
		ato: 3,
		sons: [
			[.3, "c3fio"],
			[1.9, "c3mao"],
			[2.2, "c3larga"],
			[3.2, "c3ri"],
			[4.6, "c3ombro"]
		]
	},
	{
		nr: 9,
		d: 7,
		f: aLuzDesce,
		ato: 3,
		sons: [
			[0, "c3corre"],
			[2.3, "c3trinca"],
			[5, "c3gruta"],
			[6.6, "c3some"]
		]
	},
	{
		nr: 10,
		d: 5,
		f: aFilaVolta,
		ato: 4,
		leg: [1, 1.2],
		sons: [[0, "c3volta"]]
	},
	{
		nr: 11,
		d: 6,
		f: naPraca11,
		ato: 4,
		sons: [[0, "c3praca"], [4.2, "c3fala"]]
	},
	{
		nr: 12,
		d: 5,
		f: oBaldeCheio,
		ato: 4,
		sons: [
			[.8, "c3cheio"],
			[1.6, "c3passam"],
			[3.6, "c3baixa"]
		]
	},
	{
		nr: 13,
		d: 7.5,
		f: oReflexo,
		ato: 5,
		sons: [
			[.8, "c3ajoelha"],
			[1.6, "c3despeja"],
			[4.5, "c3vazio"],
			[5.8, "c3inteiros"]
		]
	}
];
const LISTA4 = [
	{
		nr: 1,
		d: 5,
		f: asMaosVazias,
		ato: 0,
		sons: [[0, "c4rua"], [1.45, "c4escapa"]]
	},
	{
		nr: 2,
		d: 5.5,
		f: oDadoCai,
		ato: 0,
		leg: [0, 3],
		sons: [
			[0, "c4rola"],
			[1.2, "c4quina"],
			[2.4, "c4cai"]
		]
	},
	{
		nr: 3,
		d: 4.5,
		f: oLivro,
		ato: 0,
		leg: [
			0,
			0,
			1.5
		],
		sons: [
			[1.62, "c4livro"],
			[2.05, "c4ri"],
			[3.05, "c4leem"]
		]
	},
	{
		nr: 4,
		d: 5.5,
		f: aFraseNaParede,
		ato: 1,
		sons: [
			[.4, "c4chegam"],
			[1.5, "c4glifo"],
			[1.8, "c4glifo"],
			[2.15, "c4glifo"],
			[3.34, "c4glifo"]
		]
	},
	{
		nr: 5,
		d: 6.5,
		f: aEsperaDoBarulho,
		ato: 1,
		sons: [
			[1, "c4puxa"],
			[1.8, "c4alto"],
			[5.2, "c4posto"]
		]
	},
	{
		nr: 6,
		d: 4.5,
		f: oDadoEspera,
		ato: 1,
		leg: [1, 1.2]
	},
	{
		nr: 7,
		d: 5.5,
		f: aMarcaNova,
		ato: 2,
		sons: [[1.4, "c4parte"], [3.2, "c4viram"]]
	},
	{
		nr: 8,
		d: 5,
		f: perguntarAUmaPedra,
		ato: 2,
		sons: [
			[0, "c4vento"],
			[.7, "c4folha"],
			[3.4, "c4fio"],
			[4.45, "c4atras"]
		]
	},
	{
		nr: 9,
		d: 5.5,
		f: oPontoDesce,
		ato: 2,
		sons: [[1.8, "c4voce"], [3.78, "c4junta"]]
	},
	{
		nr: 10,
		d: 6.5,
		f: oCaminhoAberto,
		ato: 3,
		leg: [
			2,
			1,
			5
		],
		sons: [[1.3, "c4recuam"], [3.33, "c4vem"]]
	},
	{
		nr: 11,
		d: 5,
		f: sobrouEle,
		ato: 3,
		sons: [[1, "c4pousa"]]
	},
	{
		nr: 12,
		d: 7,
		f: ninguemJoga,
		ato: 4,
		sons: [
			[.8, "c4toca"],
			[1.28, "c4toca"],
			[1.76, "c4toca"],
			[4.4, "c4degrau"]
		]
	},
	{
		nr: 13,
		d: 5,
		f: aManta$1,
		ato: 4,
		sons: [
			[.55, "c4po"],
			[2.42, "c4manta"],
			[2.85, "c4alivio"],
			[3.35, "c4vao"]
		]
	},
	{
		nr: 14,
		d: 8,
		f: aPalavraQueFica,
		ato: 5,
		sons: [
			[.62, "c4dobra"],
			[2.4, "c4olha"],
			[2.95, "c4foge"],
			[5, "c4fim"]
		]
	}
];
const CONTOS = {
	1: monta(HISTORIA1, LISTA1, cidadeComCasa),
	2: monta(HISTORIA2, LISTA2, casaNaCova),
	3: monta(HISTORIA3, LISTA3, aFilaNoMuro),
	4: {
		...monta(HISTORIA4, LISTA4, aPracaVazia),
		abre: oPontoEmCima,
		giz: (t) => t > T0P.risca - .05 && t < T0P.chega || t > T0P.ponto - .03 && t < T0P.ponto + .1,
		volta: aPalavraEncolhe
	}
};
// src/ui/conto/rostoviva.ts
const G = Math.PI / 180;
const gs = (d, s) => Math.exp(-(d * d) / (2 * s * s));
const curva = (T) => {
	const p = liso3(T, 8);
	return (y) => {
		if (y <= p[0][0]) return p[0][1];
		for (let i = 1; i < p.length; i++) if (y <= p[i][0]) return mix(p[i - 1][1], p[i][1], (y - p[i - 1][0]) / (p[i][0] - p[i - 1][0] || 1));
		return p[p.length - 1][1];
	};
};
const LARG = curva([
	[-24, .2],
	[-22.6, 5.6],
	[-19, 10.2],
	[-14, 13.2],
	[-9, 14.4],
	[-4, 14.5],
	[1, 14.2],
	[5, 13.8],
	[9, 13],
	[13, 11.7],
	[16.5, 9.8],
	[19.5, 7.4],
	[21.4, 5.4],
	[23.2, 3.8],
	[25, 2.4]
]);
const FRENTE = curva([
	[-24, 1],
	[-22.6, 8],
	[-19, 14],
	[-14, 18],
	[-9, 19.7],
	[-5, 20.1],
	[-2, 18.9],
	[2, 18.8],
	[6, 19.2],
	[9.5, 19.8],
	[12, 20.2],
	[14.6, 20],
	[16.6, 18.8],
	[19, 19.6],
	[21, 19],
	[22.4, 16.6],
	[24, 11],
	[25, 6]
]);
const pele = (x, y, abre = 1) => {
	const W = Math.max(.3, LARG(y));
	const m = Math.min(1, Math.abs(x) / W);
	let z = FRENTE(y) * Math.max(0, 1 - m ** 2.25) ** .52;
	const a = Math.abs(x);
	const u = (y + 3.4) / 11;
	if (u > 0) {
		const h = y < 7.2 ? .9 + 4.3 * Math.min(1, u) ** 1.25 : 5.2 * Math.max(0, 1 - ((y - 7.2) / 1.9) ** 2);
		z += h * gs(x, y < 7.2 ? 1.05 + .55 * Math.min(1, u) : 1.75) * cl((y + 3.4) / 2);
	}
	z += .7 * gs(x, 1.35) * gs(y - 6.6, 1.3);
	z += 2 * gs(a - 2.35, .85) * gs(y - 7.7, 1.05);
	z -= .5 * gs(a - 3.6, .6) * gs(y - 7.6, 1.2);
	z -= 2.7 * gs(a - 5.7, 3.1) * gs(y + 1.9, 2.2) + .9 * gs(a - 2.9, 1.1) * gs(y + 1.6, 1.6);
	z += (1.75 + .25 * (1 - abre)) * gs(a - 6, 1.95) * gs(y + .9, 1.45);
	z += .75 * gs(a - 6.4, 3.6) * gs(y + 5.6, 1.2);
	z += 1.25 * gs(a - 9.2, 2.6) * gs(y - 3.6, 2.4) - 1 * gs(a - 8.6, 2.2) * gs(y - 10.4, 3) + .5 * gs(a - 9.6, 1.8) * gs(y - 14, 2.4);
	z -= .32 * gs(a - (4.4 + .28 * (y - 9)), .55) * gs(y - 10.4, 2.2);
	z += 1.1 * gs(x, 2.9) * gs(y - 12.1, .7) + 1.35 * gs(x, 2.5) * gs(y - 14.1, .8) - .95 * gs(x, 3) * gs(y - 13, .36);
	z -= .28 * gs(x, .45) * gs(y - 10.3, .9) + .45 * gs(a - 5, .7) * gs(y - 12.9, .7);
	z += 1.1 * gs(x, 2.6) * gs(y - 19.4, 1.7);
	return z;
};
const NU = 72;
const NV = 104;
let GRADE = null;
const grade = () => GRADE ??= Array.from({ length: 105 }, (_, j) => {
	const y = -24 + 49 * j / NV;
	const W = LARG(y);
	return Array.from({ length: 73 }, (_, i) => {
		const x = W * Math.sin((-1 + 2 * i / NU) * Math.PI / 2);
		const z = pele(x, y, 1);
		return {
			x,
			y,
			z,
			d: pele(x, y, 0) - z,
			c: (1 - .42 * noLabio(x, y)) * (1 - .1 * gs(Math.abs(x) - 6, 3) * gs(y + 2.4, 1.6))
		};
	});
});
const noLabio = (x, y) => {
	const a = Math.abs(x);
	if (a > 4.9) return 0;
	const f = 1 - (a / 4.9) ** 1.8;
	const cima = 13 - 1.6 * f - .25 * gs(a - 1, .6) + .3 * gs(x, .45);
	const baixo = 13 + 2.05 * f;
	return cl((y - cima) / .35) * cl((baixo - y) / .35);
};
const vis = (p) => p[2] > 0;
function rosto3(o) {
	const ca = Math.cos(o.vira * G), sa = Math.sin(o.vira * G), cp = Math.cos(o.ergue * G), sp = Math.sin(o.ergue * G), cr = Math.cos((o.rola ?? 0) * G), sr = Math.sin((o.rola ?? 0) * G);
	const Q = (p, w = 1) => {
		const y0 = p[1] - 11;
		const z0 = p[2] + 5;
		const y1 = y0 * cp - z0 * sp;
		const z1 = y0 * sp + z0 * cp;
		const x2 = p[0] * ca + z1 * sa;
		const z2 = -p[0] * sa + z1 * ca;
		const x3 = x2 * cr - y1 * sr;
		const y3 = x2 * sr + y1 * cr;
		const q = [
			mix(p[0], x3, w),
			mix(y0, y3, w) + 11,
			mix(z0, z2, w) - 5
		];
		const f = 1 / (1 - q[2] * .0042);
		return [
			o.x + q[0] * f * o.e,
			o.y + (q[1] - 4) * f * o.e + 4 * o.e,
			q[2] * o.e
		];
	};
	const P = (x, y, dz = 0) => Q([
		x,
		y,
		pele(x, y, o.abre) + dz
	]);
	const ms = [];
	const gd = grade();
	const cab = gd.map((l) => l.map((g) => Q([
		g.x,
		g.y,
		g.z + g.d * (1 - o.abre)
	])));
	ms.push({
		p: cab,
		cor: (i, j) => gd[j][i].c,
		id: 1,
		mole: 1.6 * o.e,
		brilho: .1 + .34 * o.molha
	});
	for (const l of [-1, 1]) {
		const an = [
			[
				13.9,
				-2.6,
				-1.5
			],
			[
				15.4,
				-3.4,
				-2.8
			],
			[
				16,
				-1.2,
				-3.2
			],
			[
				15.6,
				1.8,
				-2.8
			],
			[
				14.8,
				4.2,
				-1.8
			],
			[
				13.6,
				5.2,
				-.8
			]
		].map(([a, b, c]) => Q([
			a * l,
			b,
			c
		]));
		ms.push({
			p: tubo3(liso3(an, 4), () => 1 * o.e, {
				nu: 10,
				ach: .8
			}),
			cor: () => .9,
			id: 2,
			mole: .8 * o.e
		});
	}
	const pes = [];
	for (let j = 0; j <= 16; j++) {
		const u = j / 16;
		const y = 10 + 28 * u;
		const w = 1 - cl((u - .05) / .6);
		const rx = 8.7 - .9 * Math.sin(u * Math.PI * .8) + 3.4 * Math.max(0, u - .72) * 3.6 ** (1 + u);
		const l = [];
		for (let i = 0; i <= 30; i++) {
			const g = Math.PI * (i / 30);
			const x = -Math.cos(g) * rx;
			let z = Math.sin(g) * (7.4 + 1.2 * u) - 2.4 - 2 * u;
			z += .8 * gs(Math.abs(x) - (6 - 4.6 * u), .9);
			z += .5 * gs(x, 1.2) * gs(u - .42, .12);
			l.push(Q([
				x,
				y,
				z
			], w));
		}
		pes.push(l);
	}
	ms.push({
		p: pes,
		cor: () => .86,
		id: 3,
		mole: 2 * o.e,
		brilho: .4 * o.molha
	});
	const omb = [];
	for (let j = 0; j <= 14; j++) {
		const u = j / 14;
		const l = [];
		for (let i = 0; i <= 48; i++) {
			const x = -36 + 1.5 * i;
			const a = Math.abs(x);
			const y = 26.6 + 3.4 * Math.exp(-((a / 6.5) ** 2)) * 1.5 + .0115 * Math.max(0, a - 9) ** 2 + (a > 26 ? .09 * (a - 26) ** 2 : 0) + u * 26;
			const pr = Math.sin(a * .75 + .6 + u * 2) * .5 * cl((a - 7) / 8) * u;
			l.push(Q([
				x,
				y,
				1 + 7.5 * Math.sin(Math.min(1, u * 2.2) * 1.57) - .006 * x * x + pr
			], 0));
		}
		omb.push(l);
	}
	ms.push({
		p: omb,
		cor: () => .6,
		id: 4,
		mole: 2.4 * o.e
	});
	const RISCA = 2.2;
	const FR = [
		[
			RISCA,
			-18.6,
			15.2
		],
		[
			6.2,
			-18.6,
			14.6
		],
		[
			11,
			-14.2,
			11.4
		],
		[
			13.9,
			-7,
			7.6
		],
		[
			14.7,
			0,
			4.6
		],
		[
			14.5,
			8,
			3.4
		],
		[
			13,
			17,
			4
		],
		[
			12.6,
			27,
			6
		],
		[
			14.2,
			38,
			8.6
		],
		[
			14.6,
			50,
			9
		]
	];
	const ME = [
		[
			RISCA,
			-26.9,
			5
		],
		[
			8.6,
			-24.4,
			6
		],
		[
			14.4,
			-17.6,
			5.4
		],
		[
			17.8,
			-8,
			3.4
		],
		[
			19,
			2,
			1.6
		],
		[
			19.2,
			11,
			.6
		],
		[
			18.4,
			20,
			1
		],
		[
			18.8,
			29,
			3
		],
		[
			21,
			39,
			6.4
		],
		[
			22,
			50,
			7
		]
	];
	const TR = [
		[
			RISCA,
			-26.6,
			-8
		],
		[
			9.4,
			-23.8,
			-8
		],
		[
			16.2,
			-17,
			-8.4
		],
		[
			19.2,
			-6,
			-9
		],
		[
			20.6,
			4,
			-9.4
		],
		[
			21,
			13,
			-9
		],
		[
			21.6,
			22,
			-7.6
		],
		[
			23.6,
			31,
			-5
		],
		[
			26.6,
			41,
			-1.6
		],
		[
			28,
			50,
			0
		]
	];
	const lz = [
		-.42,
		-.62,
		.66
	];
	const riscos = [];
	const tras = [];
	for (let j = 0; j <= 26; j++) {
		const y = -4 + 2.1 * j;
		tras.push(Array.from({ length: 61 }, (_, i) => {
			const x = -1 + i / 30;
			return Q([
				x * (17.4 + .1 * j) + .7 * Math.sin(j * .5 + i * .7),
				y,
				-11 + 2.4 * Math.sin(i * 1.7) * .3 + .12 * j
			], 1 - cl((j - 2) / 12));
		}));
	}
	ms.push({
		p: tras,
		cor: (i, j) => .04 + .2 * Math.max(0, Math.sin(i * 2.4 + Math.sin(j * .5))) ** 3,
		cru: true,
		id: 7,
		mole: 3 * o.e
	});
	for (const l of [-1, 1]) {
		const NC = 110;
		const h = (n) => {
			const s = Math.sin(n * 127.1 + (l > 0 ? 311.7 : 74.7)) * 43758.5453;
			return s - Math.floor(s);
		};
		const cols = [];
		const tom = [];
		for (let i = 0; i <= NC; i++) {
			const u = i / NC;
			const a = u < .5 ? 1 - u * 2 : 0;
			const b = 1 - Math.abs(u - .5) * 2;
			const c = u > .5 ? u * 2 - 1 : 0;
			const mecha = Math.sin(u * 23 + (l > 0 ? 1 : 0)) * .5 + Math.sin(u * 61) * .3;
			const li = liso3(FR.map((_, j) => {
				const p = [
					0,
					1,
					2
				].map((n) => FR[j][n] * a + ME[j][n] * b + TR[j][n] * c);
				const baixo = cl((j - 4) / 5);
				return [
					(j === 0 ? RISCA + (l > 0 ? .05 : -.05) : l * (p[0] + mecha * (.35 + 1.1 * baixo) * cl(j / 2)) + (j === 1 && l < 0 ? RISCA * .6 : 0)) + baixo * 1.3 * Math.sin(o.t * 1.5 + u * 5 + j * .6) * (1 - .5 * o.molha) + baixo * 2.3 * Math.sin(j * 1.35 + u * 7 + (l > 0 ? 1 : 0)),
					p[1] + (j < 2 ? 0 : 0),
					p[2] + mecha * .5 * cl(j / 2)
				];
			}), 5);
			cols.push(li.map((p, n) => Q(p, 1 - cl((n / li.length - .45) / .32) ** .8)));
			tom.push(.2 + .72 * h(i) ** 1.6 * (.65 + .35 * Math.sin(u * 40 + 1)) + (i % 9 === 0 ? -.14 : 0));
		}
		for (let i = 1; i < NC; i += 2) riscos.push({
			p: cols[i],
			k: i,
			l
		});
		const nl = cols[0].length;
		const p = [];
		for (let j = 0; j < nl; j++) p.push(cols.map((q) => q[j]));
		const luz = p.map((ln, j) => ln.map((q, i) => {
			const u = i / NC;
			const v = j / (nl - 1);
			const s = p[Math.min(nl - 1, j + 1)][i];
			const r = p[Math.max(0, j - 1)][i];
			const d = [
				s[0] - r[0],
				s[1] - r[1],
				s[2] - r[2]
			];
			const dl = Math.hypot(d[0], d[1], d[2]) || 1;
			const co = (d[0] * lz[0] + d[1] * lz[1] + d[2] * lz[2]) / dl;
			const kj = Math.sqrt(Math.max(0, 1 - co * co)) ** 7;
			const esq = l < 0 ? 1.08 : .98;
			return cl((tom[i] * (.5 + .75 * kj) + .28 * o.molha * kj * (tom[i] > .4 ? 1 : 0)) * esq * (1 - .45 * u * cl(v * 2.4)) + .05, 0, 1.02);
		}));
		ms.push({
			p,
			cor: (i, j) => luz[j][i],
			cru: true,
			id: 5 + (l > 0 ? 1 : 0),
			mole: 2.6 * o.e
		});
	}
	const R = relevo([
		o.x - 40 * o.e,
		o.y - 36 * o.e,
		o.x + 40 * o.e,
		Math.min(61, o.y + 50 * o.e)
	], 5.34, ms, {
		l: [
			-.34,
			-.5,
			.8
		],
		base: .36,
		forca: .62
	}, .4);
	const out = [R.it];
	const ve = (p) => R.z(p[0], p[1]) - p[2] < .9 * o.e;
	const risco = (ps, q) => {
		let g = [];
		const fim = () => {
			if (g.length > 1) out.push({
				p: g,
				c: true,
				apaga: !q.claro,
				e: q.e,
				fino: q.fino,
				t: q.t
			});
			g = [];
		};
		for (const p of ps) {
			const w = P(p[0], p[1], q.dz ?? 0);
			if (vis(w) && ve(w)) g.push([w[0], w[1]]);
			else fim();
		}
		fim();
	};
	const area = (ps, k, t) => {
		const f = ps.map((p) => P(p[0], p[1]));
		out.push({
			f: f.map((p) => [p[0], p[1]]),
			k: 0
		});
		if (k > 0) out.push({
			f: f.map((p) => [p[0], p[1]]),
			k,
			t
		});
	};
	for (const l of [-1, 1]) {
		const bz = [];
		const go = [];
		for (let i = 0; i <= 56; i++) {
			const f = i / 56 * 24;
			const p = l > 0 ? 24 + f : 24 - f;
			const n = Math.floor(p);
			const at = (j) => {
				const a = omb[j][Math.min(48, n)];
				const b = omb[j][Math.min(48, n + 1)];
				return a.map((c, k) => mix(c, b[k], p - n));
			};
			const g = at(1);
			const z = at(i % 2 ? 2 : 3);
			if (ve(g)) go.push([g[0], g[1]]);
			if (ve(z)) bz.push([z[0], z[1]]);
		}
		if (go.length > 1) out.push({
			p: go,
			apaga: true,
			e: .34
		});
		if (bz.length > 1) out.push({
			p: bz,
			apaga: true,
			e: .4
		});
	}
	const A = o.abre;
	for (const l of [-1, 1]) {
		const L = (ps) => ps.map(([a, b]) => [a * l, b]);
		const cima = [
			[2.75, .2],
			[3.6, -1.15],
			[4.9, -2.2],
			[6.2, -2.45],
			[7.6, -2],
			[8.7, -1.05],
			[9.5, -.25]
		];
		const baixo = [
			[2.75, .2],
			[3.7, .75],
			[4.9, 1.15],
			[6.2, 1.3],
			[7.6, 1],
			[8.7, .4],
			[9.5, -.25]
		];
		const alto = cima.map(([a, b], i) => [a, mix(baixo[i][1] - .02, b, A)]);
		if (A > .1) {
			area(L([...liso3(alto, 3), ...liso3(baixo, 3).reverse()]), .94);
			const ix = 6.1 + (o.olhar?.[0] ?? 0) * l;
			const iy = -.6 + (o.olhar?.[1] ?? 0);
			const la = liso3(alto, 6);
			const lb = liso3(baixo, 6);
			const em = (tb, x) => {
				for (let i = 1; i < tb.length; i++) if (x <= tb[i][0]) return mix(tb[i - 1][1], tb[i][1], (x - tb[i - 1][0]) / (tb[i][0] - tb[i - 1][0]));
				return tb[tb.length - 1][1];
			};
			const corta = ([a, b]) => [a, Math.min(em(lb, a), Math.max(em(la, a), b))];
			const iris = roda(ix, iy, 1.95, 26, 2).map(corta);
			area(L(iris), .4, 5);
			for (let k = 0; k < 22; k++) {
				const g = k / 22 * Math.PI * 2 + .1;
				const c = k % 3;
				risco(L([[ix + Math.cos(g) * .95, iy + Math.sin(g) * .95], [ix + Math.cos(g) * (c ? 1.55 : 1.75), iy + Math.sin(g) * (c ? 1.6 : 1.8)]].map(corta)), {
					fino: true,
					claro: c !== 0,
					t: c === 1 ? 1 : 0
				});
			}
			risco(L([...iris, iris[0]]), { e: .24 });
			area(L(roda(ix, iy, .86, 16).map(corta)), 0);
			if (A > .4) {
				const b = P(l * ix - .6, corta([ix, iy - .75])[1] + .15);
				const c = P(l * ix + .75, iy + .7);
				if (ve(b)) out.push({
					f: roda(b[0], b[1], .5 * o.e, 10),
					k: 0
				}, {
					f: roda(b[0], b[1], .5 * o.e, 10),
					k: 1,
					t: 9
				}, {
					dot: [
						c[0],
						c[1],
						.18
					],
					t: 9
				});
			}
			risco(L(alto.map(([a, b]) => [a, b + .35 * A])), { fino: true });
		}
		risco(L(liso3(alto, 4)), { e: .56 });
		const la = liso3(alto, 4);
		for (let k = 2; k < la.length; k += 1) {
			const u = k / (la.length - 1);
			const [a, b] = la[k];
			const c = mix(1.05, -1, A) * (.4 + .75 * u);
			const p0 = P(a * l, b);
			const p1 = P((a + .55 * u + .12) * l, b + c * .6, .5);
			const p2 = P((a + 1.1 * u + .1) * l, b + c, .8);
			if (ve(p0)) out.push({
				p: [
					p0,
					p1,
					p2
				].map((p) => [p[0], p[1]]),
				c: true,
				apaga: true,
				fino: k % 3 !== 0,
				e: .3
			});
		}
		risco(L([
			[2.9, mix(-1.2, -1.7, A)],
			[4.4, mix(-2.5, -3.2, A)],
			[6.2, mix(-2.9, -3.6, A)],
			[8, mix(-2.2, -3, A)],
			[9.7, -1.4]
		]), { e: .36 });
		if (A > .1) {
			risco(L(liso3(baixo.slice(1), 3)), { fino: true });
			for (let k = 2; k < 6; k++) {
				const [a, b] = baixo[k];
				risco(L([[a + .2, b + .1], [a + .45, b + .6]]), { fino: true });
			}
		}
		risco(L([
			[3.6, 2.2],
			[5.4, 3],
			[7.6, 2.5]
		]), { fino: true });
		const fr = 1 - o.paz;
		for (let k = 0; k < 52; k++) {
			const u = k / 51;
			const x = 2.5 + 8.2 * u;
			const y = -5.6 - 1.9 * Math.sin(Math.min(1, u * 1.35) * Math.PI * .56) + 1.9 * Math.max(0, u - .62) + fr * (.95 * Math.sin(Math.min(1, u * 1.6) * Math.PI * .5) - .85 * (1 - u) ** 2);
			const gr = .9 * (1 - .72 * u ** 1.6) * (.75 + .25 * cl(u * 6));
			const g = mix(-1.25, .25, Math.min(1, u * 1.2)) + .16 * Math.sin(k * 5.1);
			const c = 1.25 * (1 - .35 * u);
			const d = k * .618 % 1 * gr;
			risco(L([[x, y + d], [x + Math.cos(g) * c, y + d + Math.sin(g) * c * .8]]), {
				fino: k % 3 !== 0,
				e: .3
			});
		}
		if (fr > .15) risco(L([
			[.95, -7.6],
			[1.15, -6.4],
			[.95, -5.4]
		]), { fino: true });
		{
			const c = P(1.55 * l, 8.35, .1);
			const d = P(1.55 * l, 9, .1);
			const la2 = [P(.85 * l, 8.7), P(2.35 * l, 8.6)];
			const ab = Math.max(.28, Math.hypot(d[0] - c[0], d[1] - c[1]) * .5 + .011 * Math.max(0, o.ergue) * o.e);
			if (R.z(c[0], c[1]) - c[2] < 2.4 * o.e) {
				const g = Math.atan2(la2[1][1] - la2[0][1], la2[1][0] - la2[0][0]);
				const w = Math.hypot(la2[1][0] - la2[0][0], la2[1][1] - la2[0][1]) * .38;
				out.push({
					f: roda(0, 0, w, 12, ab).map(([a, b]) => [mix(la2[0][0], la2[1][0], .5) + a * Math.cos(g) - b * Math.sin(g), mix(la2[0][1], la2[1][1], .5) + a * Math.sin(g) + b * Math.cos(g)]),
					k: 0
				});
			}
		}
		risco(L([
			[2.7, 9],
			[3.5, 8.3],
			[3.55, 7.2],
			[2.9, 6.3]
		]), { e: .3 });
	}
	for (const { p, k, l } of riscos) {
		const m = (k * .618 + (l > 0 ? .3 : 0)) % 1;
		const ini = Math.floor(m * 9);
		const fim = p.length - Math.floor(m * 7 % 1 * 10);
		let g = [];
		const solta = () => {
			if (g.length > 2) out.push({
				p: g,
				c: true,
				fino: k % 8 !== 1,
				e: .3,
				apaga: m < .3,
				t: m > .72 ? 1 : m > .5 ? 0 : 5
			});
			g = [];
		};
		for (let n = ini; n < fim; n++) if (R.z(p[n][0], p[n][1]) - p[n][2] < .7 * o.e) g.push([p[n][0], p[n][1]]);
		else solta();
		solta();
	}
	const solto = (ps, q, w) => {
		const l = liso3(ps, 5);
		out.push({
			p: l.map((p, n) => {
				const r = Q(p, w(n / (l.length - 1)));
				return [r[0], r[1]];
			}),
			c: true,
			...q
		});
	};
	for (let k = 0; k < 10; k++) {
		const l = k % 2 ? 1 : -1;
		const a = Math.sin(k * 3.7);
		const s = Math.sin(o.t * 1.7 + k) * .5 * (1 - .6 * o.molha);
		solto([
			[
				l * (9 + a * 3),
				-25.2 + .6 * a,
				4 - k * .6
			],
			[
				l * (15.4 + a * .8),
				-18.4 + a,
				2 - k * .6
			],
			[
				l * (19.2 + a * .8) + s,
				-8 + a * 2,
				0
			],
			[
				l * (20.2 + a) + s,
				4 + 3 * a,
				-1
			],
			[
				l * (19.4 + 1.6 * a) + s,
				16 + 3 * a,
				-1
			]
		], {
			fino: true,
			t: k % 3 ? 5 : 1
		}, (u) => 1 - .3 * cl((u - .6) / .4));
	}
	for (let k = 0; k < 14; k++) {
		const l = k % 2 ? 1 : -1;
		const a = Math.sin(k * 5.3);
		const s = Math.sin(o.t * 1.3 + k) * .7;
		solto([
			[
				l * (18.6 + .5 * a),
				6,
				-3
			],
			[
				l * (19 + a) + .4 * s,
				15 + a * 2,
				-2
			],
			[
				l * (18.6 + 2.2 * a) + s,
				26,
				0
			],
			[
				l * (21 + 2.6 * a) + s,
				37 + a * 3,
				3
			]
		], {
			fino: true,
			t: k % 3 ? 5 : 1
		}, (u) => 1 - cl((u - .05) / .5));
	}
	[
		[
			[2.4, -20.4],
			[4.4, -15.5],
			[5.3, -11],
			[4.6, -7.4]
		],
		[
			[3.2, -20.2],
			[8.6, -14.2],
			[10.9, -8],
			[11.8, -1.5],
			[11.2, 4]
		],
		[
			[2, -20.4],
			[-2.6, -16],
			[-6.6, -11.2],
			[-7.8, -8]
		],
		[
			[1.4, -20.6],
			[-8.4, -14.6],
			[-11.9, -6.5],
			[-12.6, 2],
			[-11.2, 8.5],
			[-11, 12]
		],
		[
			[2.8, -20.4],
			[6.8, -15.4],
			[8.8, -10.6],
			[9.2, -7.6]
		],
		[
			[1.7, -20.5],
			[-5.4, -15.4],
			[-9.6, -9.6],
			[-10.6, -5]
		]
	].forEach((m) => {
		risco(liso3(m, 4), {
			e: .3,
			dz: .2
		});
		risco(liso3(m.map(([a, b], i) => [a + .35 + .1 * i, b]), 4), {
			fino: true,
			dz: .2
		});
		risco(liso3(m.map(([a, b]) => [a - .32, b]), 4), {
			fino: true,
			claro: true,
			t: 1,
			dz: .2
		});
	});
	const bo = .1 + .55 * (o.boca ?? 0);
	if (bo > .2) area([
		[-3, 13],
		[-1.2, 12.95],
		[0, 13.05],
		[1.2, 12.95],
		[3, 13],
		[1.6, 13.05 + bo],
		[0, 13.15 + bo],
		[-1.6, 13.05 + bo]
	], 0);
	risco(liso3([
		[-4.9, 12.75],
		[-3.1, 13],
		[-1, 12.9],
		[0, 13.15],
		[1, 12.9],
		[3.1, 13],
		[4.9, 12.75]
	], 3), { e: .42 });
	risco([
		[-1.9, 15.7],
		[0, 16],
		[1.9, 15.7]
	], { fino: true });
	for (const l of [-1, 1]) risco([[.55 * l, 9.6], [.75 * l, 11.1]], { fino: true });
	for (const l of [-1, 1]) risco([[4.8 * l, 12.5], [5.25 * l, 12.95]], { e: .3 });
	for (const x of [
		-1.7,
		-.5,
		.8,
		1.9
	]) risco([[x, 13.9], [x * 1.08, 14.5]], { fino: true });
	for (let k = 0; k < 34; k++) {
		const p = P((k % 2 ? 1 : -1) * (2.4 + 8 * (k * .618 % 1)), 2.2 + 4.6 * (k * .377 % 1));
		if (ve(p)) out.push({
			p: [[p[0], p[1]], [p[0] + .12, p[1]]],
			fino: true,
			reto: true,
			t: 5
		});
	}
	return {
		i: out,
		P,
		ve
	};
}
// src/ui/conto/chuvaviva.ts
const DANO$1 = {
	dano: 1,
	frio: 1
};
const chuva = (t, k, o = {}) => {
	const out = [];
	const q = rnd(5150);
	const n = Math.round(150 * k);
	for (let i = 0; i < n; i++) {
		const p = q();
		const v = 95 + 90 * p;
		const l = 2.2 + 4.6 * p;
		const inc = (o.v ?? .16) * (.8 + .4 * p);
		const y = (q() * 84 + t * v) % 84 - 14;
		const x = (q() * 150 - y * inc + 300) % 150 - 14;
		out.push({
			p: [[x, y], [x - l * inc, y + l]],
			fino: true,
			reto: true,
			t: p > .72 ? 1 : p > .35 ? 5 : 4
		});
	}
	if (o.chao !== void 0) for (let i = 0; i < 46 * k; i++) {
		const c = (q() + t * (1.6 + q())) % 1;
		const g = Math.floor(t * 1.6 + i * .37);
		const x = hash(i * 7 + 1, g) * 128 - 4;
		const y = o.chao + 1 + hash(i * 3 + 2, g + 5) ** 1.2 * (62 - o.chao);
		const r = (.3 + 2 * c) * (.4 + (y - o.chao) / 26);
		out.push({
			p: roda(x, y, r, 12, r * .3),
			fino: true,
			reto: true,
			t: c > .6 ? 4 : 5
		});
		if (c < .3) out.push({
			p: [[x, y], [x - .4, y - 1.1]],
			fino: true,
			t: 1
		}, {
			p: [[x, y], [x + .5, y - .9]],
			fino: true,
			t: 1
		});
	}
	return out;
};
const fecha = (t, k) => {
	const o = [];
	for (let f = 0; f < 3; f++) {
		const bs = [];
		for (let m = 0; m < 15; m++) {
			const u = m / 14;
			const vem = mix(u < .5 ? -70 : 70, 0, suave(k * 1.25 - .25 * Math.abs(u - .5)));
			bs.push([
				-8 + u * 136 + vem + 2.5 * Math.sin(t * .35 + m * 2 + f),
				-8 + f * 6.5 + 2.6 * Math.sin(m * 2.3 + f * 1.7),
				6.4 + 2.6 * Math.abs(Math.sin(m * 1.9 + f))
			]);
		}
		o.push(...massa(bs, .95, t * .25 + f, {
			tons: [4, f === 2 ? 5 : 4],
			e: .3
		}));
	}
	return o;
};
const A$1 = {
	saia: .1,
	listras: 2,
	cabelo: "curto",
	rosto: 1
};
const B$1 = {
	saia: .24,
	listras: 3,
	cabelo: "coque",
	rosto: -1
};
const corda$1 = (a, c, b) => {
	const p = [
		0,
		.25,
		.5,
		.75,
		1
	].map((u) => [mix(a[0], c[0], u), mix(a[1], c[1], u) + Math.sin(u * Math.PI) * b]);
	return [{
		p,
		c: true,
		e: .9,
		apaga: true
	}, {
		p,
		c: true,
		e: .42
	}];
};
const PARTE = 2.55;
const semLei = (t) => {
	const { cena: c } = cidade3d(120 + t, {
		p: [
			6.5,
			1.9,
			1.2
		],
		yaw: 0,
		pitch: 3,
		f: 62
	}, -99, {
		...DANO$1,
		so: true
	});
	c.g[0].i = [
		...ceu(t, {
			ate: 60,
			esc: 1.2,
			anda: .3
		}),
		...nuvens(t + 80, { corre: 3 }),
		...fecha(t, .34 * de(t, 1.5, 5))
	];
	const y = 57;
	const b = t - PARTE;
	const olha = de(t, .85, 1.05) * (1 - de(t, 1.45, 1.65));
	const f = 1 + .5 * de(t, 1.5, 2.4);
	const px = Math.sin(t * (3.4 + f)) * f * (1 - .8 * olha);
	const pA = {
		le: [-36, -14],
		ld: [32, 6],
		be: [62, 78],
		bd: [70, 92],
		inc: (-16 - 8 * px) * (1 - .5 * olha),
		cab: 8 + 6 * olha
	};
	const pB = {
		le: [-32, -6],
		ld: [36, 14],
		be: [-70, -92],
		bd: [-62, -78],
		inc: (16 - 8 * px) * (1 - .5 * olha),
		cab: -8 - 6 * olha
	};
	const i = [{
		f: [
			[-4, 50],
			[124, 50],
			[124, 62],
			[-4, 62]
		],
		k: .12,
		t: 4
	}];
	const hA = [];
	const hB = [];
	let ax = 21 - 2.6 * px;
	let bx = 101 - 2.6 * px;
	let a = pA;
	let d = pB;
	let gA;
	let gB;
	if (b < 0) {
		gA = figura(ax, y, 40, a, {
			...A$1,
			rosto: olha > .5 ? 0 : 1,
			vento: .3
		}, hA);
		gB = figura(bx, y, 40, d, {
			...B$1,
			rosto: olha > .5 ? 0 : -1,
			vento: .3
		}, hB);
	} else {
		const cai = salta(b, 0, .42);
		const lev = de(b, 1.15, 1.7);
		const vai = Math.max(0, b - 1.75);
		const no = {
			le: [58, 12],
			ld: [74, 24],
			be: [-48, -20],
			bd: [-30, -8],
			inc: -30,
			cab: 12
		};
		const nm = {
			le: [-74, -24],
			ld: [-58, -12],
			be: [30, 8],
			bd: [48, 20],
			inc: 30,
			cab: -12
		};
		const f2 = vai * 6.4;
		a = lev < 1 ? mistura(mistura(pA, no, cai), {
			...EM_PE,
			be: [-20, 14],
			bd: [20, -14],
			cab: 10
		}, lev) : {
			...andando(f2, -1),
			cab: -8,
			inc: -8
		};
		d = lev < 1 ? mistura(mistura(pB, nm, cai), {
			...EM_PE,
			be: [-20, 14],
			bd: [20, -14],
			cab: -10
		}, lev) : {
			...andando(f2, 1),
			cab: 8,
			inc: 8
		};
		ax = 21 - 7 * cai - vai * 12;
		bx = 101 + 6 * cai + vai * 12;
		gA = figura(ax, y, 40, a, {
			...A$1,
			rosto: lev > .7 ? -1 : 1,
			vento: .3
		}, hA);
		gB = figura(bx, y, 40, d, {
			...B$1,
			rosto: lev > .7 ? 1 : -1,
			vento: .3
		}, hB);
	}
	const foge = Math.max(0, b - .05);
	const cb = cabra(60 + foge * 6 + foge * foge * 20, 56, 11.5, 1, t * (1 + foge), b < 0 ? cl(px, -1, 1) : 0, b < 0 ? .35 : 1.3);
	i.push({
		f: roda(60 + foge * 6 + foge * foge * 20, 56.4, 12, 14, 1.6),
		k: .4,
		t: 4
	}, {
		f: roda(ax, y, 9, 14, 1.2),
		k: .4,
		t: 4
	}, {
		f: roda(bx, y, 9, 14, 1.2),
		k: .4,
		t: 4
	}, ...cb.i);
	const nz = [cb.pesc[0] - .6, cb.pesc[1] + .2];
	if (b < 0) i.push(...corda$1(hA[1], nz, .4), ...corda$1(hB[0], nz, .4));
	else {
		const w = 9 * Math.exp(-b * 3) * Math.sin(b * 22);
		i.push(...corda$1(hA[1], [hA[1][0] + 13 - 5 * cl(b * 2), mix(hA[1][1] + w, y, cl(b * 1.7))], 2 + w * .3), ...corda$1(hB[0], [hB[0][0] - 13 + 5 * cl(b * 2), mix(hB[0][1] - w, y, cl(b * 1.7))], 2 - w * .3));
		if (b < .35) for (let k = 0; k < 9; k++) i.push({
			p: [[60 + Math.cos(k * .7) * (3 + b * 30), 42 + Math.sin(k * .7) * (2 + b * 20)], [60 + Math.cos(k * .7) * (5 + b * 44), 42 + Math.sin(k * .7) * (3.4 + b * 30)]],
			fino: true,
			reto: true
		});
		const q = rnd(31);
		if (b > .25 && b < 1) for (let k = 0; k < 26; k++) i.push({
			dot: [
				(k % 2 ? ax : bx) + (q() - .5) * 20 * (.5 + b),
				y - q() * 6 * b,
				.3 + .3 * q()
			],
			t: b > .6 ? 4 : 5
		});
	}
	c.g.push({
		i,
		ferve: 2
	}, {
		i: [...gA, ...gB],
		ferve: 2
	}, { i: chuva(t, .45 * de(t, 2.9, 5), { chao: 51 }) });
	const k = (a0, z) => Math.min(salta(t, a0, a0 + .22), 1 - de(t, z, z + .12));
	c.b = [{
		w: ["eu"],
		x: 34,
		y: 1.5 + px * .5,
		tx: 24,
		ty: 14,
		s: 1.05 + .35 * de(t, 1.6, 2.3),
		k: k(.25, PARTE)
	}, {
		w: ["eu"],
		x: 87,
		y: 3 - px * .5,
		tx: 98,
		ty: 14,
		s: 1.05 + .35 * de(t, 1.6, 2.3),
		k: k(.5, PARTE)
	}];
	c.escuro = .25 * de(t, 2, 5);
	return c;
};
const chove = (t) => {
	const k = de(t, .2, 2.6);
	const cor = (n) => andando(t * 11 + n, n % 2 ? 1 : -1, .8);
	const ergue = de(t, .5, 1.1);
	const olhaC = (l) => ({
		...EM_PE,
		cab: -l * 9 * ergue,
		inc: -l * 4 * ergue,
		bd: l > 0 ? [mix(14, 100, ergue), mix(6, 150, ergue)] : EM_PE.bd
	});
	const ex = [
		{
			x: -3.6,
			z: 17.5,
			h: 1.72,
			p: {
				...EM_PE,
				bd: [58, 104],
				be: [-40, -120]
			},
			r: {
				saia: .24,
				listras: 3,
				cabelo: "coque",
				rosto: 1
			}
		},
		{
			x: -3,
			z: 17.3,
			h: 1.05,
			p: {
				...EM_PE,
				inc: -5
			},
			r: {
				crianca: true,
				saia: .1,
				cabelo: "curto",
				rosto: -1
			}
		},
		{
			x: 3.1 - t * 1.9,
			z: 19,
			h: 1.72,
			p: cor(0),
			r: {
				saia: .1,
				listras: 1,
				cabelo: "curto",
				rosto: -1
			}
		},
		{
			x: -6.2 + t * 1.7,
			z: 21,
			h: 1.7,
			p: cor(3),
			r: {
				saia: .2,
				listras: 2,
				cabelo: "pano",
				rosto: 1
			}
		},
		{
			x: 2.9,
			z: 16.4,
			h: 1.74,
			p: olhaC(1),
			r: {
				saia: .12,
				listras: 2,
				cabelo: "curto",
				rosto: 2
			}
		},
		{
			x: -5.6,
			z: 15.8,
			h: 1.7,
			p: olhaC(-1),
			r: {
				saia: .22,
				listras: 1,
				cabelo: "coque",
				rosto: 2
			}
		}
	];
	const { cena: c } = cidade3d(130 + t, {
		p: [
			-1.6,
			1.7,
			9.6 + .35 * t
		],
		yaw: 2,
		pitch: 10,
		f: 56
	}, -99, {
		...DANO$1,
		so: true,
		extra: ex,
		era: .1
	});
	c.g[0].i = [...ceu(t, {
		ate: 60,
		esc: 1.2
	}), ...fecha(t + 5, .34 + .66 * k)];
	const f = figura(63, 60.5, 47, {
		le: [-6, -3],
		ld: [6, 3],
		be: [-15 - 8 * ergue, -8 - 14 * ergue],
		bd: [15 + 8 * ergue, 8 + 14 * ergue],
		inc: -1,
		cab: -3
	}, {
		saia: .24,
		listras: 2,
		cabelo: "solto",
		rosto: 2,
		vento: .2 + .12 * Math.sin(t * 2.4)
	});
	c.g.push({ i: chuva(t, .75 * k, { chao: 40 }) }, {
		i: [{
			f: roda(63, 60, 11, 16, 1.6),
			k: .4,
			t: 4
		}, ...f],
		ferve: 2
	}, { i: chuva(t + 9, .4 * k) });
	c.escuro = .25 + .3 * k;
	return c;
};
const LAVA = 6.7;
const velho = (g, t) => g.map((q) => "rel" in q ? q : {
	...q,
	t: q.t === 6 ? 6 : q.t === 4 ? 4 : t
});
const rosto = (t) => {
	const PINGOS = [
		[
			1.15,
			7.6,
			3
		],
		[
			2.05,
			-2.4,
			-11
		],
		[
			2.75,
			9.8,
			-1.5
		],
		[
			3.4,
			-6.5,
			4
		],
		[
			3.9,
			4.6,
			-12
		],
		[
			4.4,
			9.4,
			6.5
		],
		[
			4.9,
			-4.8,
			-9.5
		],
		[
			5.5,
			2.4,
			16
		],
		[
			6,
			-7.2,
			7
		]
	];
	const pisca = (a) => Math.max(0, 1 - Math.abs((t - a) / .13));
	const abre = cl(1 - .25 * de(t, 2.6, 3.8) - .85 * de(t, 4.1, 5.3) - pisca(1.24) - pisca(2.05) - .8 * pisca(3.05), 0, 1);
	const paz = de(t, 4.2, 5.8);
	const molha = de(t, 1.6, 4.6);
	const ergue = 1 + 9 * suave((t - 1.45) / 1.7) + 2 * suave((t - 4.2) / 1.6) + .5 * Math.sin(t * 1.5);
	const X = 60;
	const Y = 23 + .35 * Math.sin(t * 1.5);
	const r = rosto3({
		x: X,
		y: Y,
		e: 1.02,
		vira: -5 + 3 * suave((t - 1.3) / 2.4) + .8 * Math.sin(t * .7),
		ergue,
		rola: 1.5 * suave((t - 4) / 2),
		abre,
		paz,
		boca: .35 * de(t, 1.2, 2) * (1 - .7 * paz) + .12 * Math.sin(t * 1.5),
		molha,
		olhar: [mix(-.35, 0, de(t, 1.3, 1.8)), mix(.05, -.55, de(t, 1.35, 1.9))],
		t
	});
	const ag = [];
	const conta = (x, y, k) => {
		const p = r.P(x, y, .25);
		if (!r.ve(p)) return;
		ag.push({
			f: roda(p[0] + .1, p[1] + .12, .42 * k, 11, .6 * k),
			k: 0
		}, {
			f: roda(p[0], p[1], .36 * k, 11, .52 * k),
			k: .98,
			t: 9
		});
	};
	const fio = (c, u, seca, e) => {
		let g = [];
		const n = 26;
		const solta = () => {
			if (g.length > 1 && seca < 1) ag.push({
				p: g.map(([a, b]) => [a + .24, b]),
				c: true,
				fino: true,
				t: 5
			}, {
				p: g,
				c: true,
				e,
				fino: e <= 0,
				t: 9
			});
			g = [];
		};
		let f = c[0];
		for (let k = Math.floor(seca * u * n); k <= n * u; k++) {
			const w = k / n * (c.length - 1);
			const m = Math.min(c.length - 2, Math.floor(w));
			f = [mix(c[m][0], c[m + 1][0], w - m) + .16 * Math.sin(k * 1.3 + c[0][0]), mix(c[m][1], c[m + 1][1], w - m)];
			const p = r.P(f[0], f[1], .1);
			if (r.ve(p)) g.push([p[0], p[1]]);
			else solta();
		}
		solta();
		return f;
	};
	for (const [t0, x, y] of PINGOS) {
		const b = t - t0;
		if (b < -.12) continue;
		const p = r.P(x, y, .2);
		if (b < 0) {
			const d = -b * 190;
			ag.push({
				p: [[p[0], p[1] - d - 5], [p[0], p[1] - d]],
				e: .4,
				t: 9,
				reto: true
			});
			continue;
		}
		if (!r.ve(p)) continue;
		if (b < .3) {
			const u = b / .3;
			for (let k = 0; k < 6; k++) {
				const g = -Math.PI * (.12 + .76 * k / 5);
				const d = .8 + 3.4 * u;
				const q = [p[0] + Math.cos(g) * d, p[1] + Math.sin(g) * d * .9 + 3.2 * u * u];
				ag.push({
					p: [q, [q[0] - Math.cos(g) * .8, q[1] - Math.sin(g) * .8]],
					fino: true,
					reto: true,
					t: 9
				});
			}
		}
		const s = Math.sign(x) || 1;
		const a = Math.abs(x);
		const c = a < 2.6 ? [
			[x, y],
			[x + s * .6, mix(y, -5, .6)],
			[s * 2.1, -3.4],
			[s * 2.7, 1],
			[s * 4.1, 6.5],
			[s * 5, 11],
			[s * 4.8, 16],
			[s * 3.2, 20.5]
		] : a < 6 && y < -4 ? [
			[x, y],
			[x + s * .4, -7.5],
			[s * 9.4, -4.4],
			[s * 10.2, 0],
			[s * 9.6, 6],
			[s * 8.2, 12],
			[s * 6, 17.6]
		] : [
			[x, y],
			[x + s * .2, y + 3],
			[x * .95, y + 7],
			[x * .82, Math.min(17, y + 12)],
			[x * .66, Math.min(20, y + 16)]
		];
		const u = cl((b - .1) / 2) ** 1.25;
		const f = fio(c, u, cl((b - 1.7) / 1.3), 0);
		if (u < 1) conta(f[0], f[1], 1);
	}
	for (const [l, t0] of [[1, 5], [-1, 5.6]]) {
		const u = suave((t - t0) / 1.7);
		if (u <= 0) continue;
		const f = fio([
			[7.2 * l, .6],
			[7 * l, 3.4],
			[6.4 * l, 7.4],
			[6.2 * l, 11.5],
			[5.2 * l, 16],
			[3.8 * l, 19.8]
		], u, 0, .26);
		conta(f[0], f[1], 1.2);
	}
	if (t > 3.6) for (let k = 0; k < 2; k++) {
		const c = (t * .9 + k * .5) % 1;
		const p = r.P(-.6 + k * 1.6, 21.5);
		ag.push({
			p: [[p[0], p[1] + c * c * 40], [p[0], p[1] + c * c * 40 + 1.2 + 2 * c]],
			e: .34,
			t: 9,
			reto: true
		});
	}
	const ch = de(t, .9, 3.6);
	const { cena: fundo } = cidade3d(140 + t, {
		p: [
			-1.6,
			1.7,
			9.4
		],
		yaw: 24,
		pitch: 13 + .35 * ergue,
		f: 74
	}, -99, {
		...DANO$1,
		so: true,
		era: .1
	});
	fundo.g[0].i = [...ceu(t, {
		ate: 40,
		esc: 1.2
	}), ...fecha(t + 9, 1)];
	const bate = [];
	const q = rnd(77 + Math.floor(t * 12));
	for (let k = 0; k < 16 * ch; k++) {
		const om = q() < .72;
		const l = q() < .5 ? -1 : 1;
		const x = om ? X + l * (13 + q() * 20) : X + (q() - .5) * 22;
		const y = om ? Y + 24.5 + .011 * (Math.abs(x - X) - 9) ** 2 + 3 * q() : r.P(0, -20)[1] - 5 + .03 * (x - X) ** 2;
		for (const a of [
			-.9,
			-.2,
			.7
		]) bate.push({
			p: [[x + a, y], [x + a * 2.2, y - .8 - q() * 1.1]],
			fino: true,
			reto: true,
			t: 1
		});
	}
	const E = [
		1 + .022 * t,
		58,
		22
	];
	const fg = fundo.g.map((x) => ({
		...x,
		i: velho(x.i, 5),
		esc: [
			1 + .008 * t,
			58,
			22
		]
	}));
	const u = t - LAVA;
	const ela = u > 0 ? [{
		i: [...r.i, ...u < .5 ? ag : []],
		ferve: 0,
		treme: .05,
		esc: E,
		lava: u
	}] : [
		{
			i: r.i,
			ferve: 4,
			treme: .05,
			esc: E
		},
		{
			i: ag,
			ferve: 0,
			treme: 0,
			esc: E
		},
		{
			i: bate,
			ferve: 0,
			esc: E
		}
	];
	const c = {
		g: [
			...fg,
			{
				i: chuva(t + 3, 1.7 * ch, { v: .045 }),
				t: 5
			},
			...ela,
			{
				i: chuva(t + 11, (.6 + .5 * de(t, LAVA, 7.7)) * ch, { v: .045 }),
				ferve: 0
			}
		],
		escuro: .3 + .1 * de(t, 8.2, 9.7)
	};
	c.b = [{
		w: ["voce"],
		x: 93,
		y: 5,
		tx: 97,
		ty: -14,
		s: 1.45,
		k: Math.min(salta(t, 5.95, 6.25), 1 - de(t, 7.45, 7.65))
	}];
	return c;
};
// src/ui/conto/tempoviva.ts
const conversa = (l, f) => (t) => ({
	...EM_PE,
	inc: 3 * l,
	bd: l > 0 ? [30 + 22 * Math.sin(t * 3 + f), 70 + 34 * Math.sin(t * 3 + f)] : [16, 8],
	be: l < 0 ? [-30 - 22 * Math.sin(t * 3 + f), -70 - 34 * Math.sin(t * 3 + f)] : [-16, -8]
});
const parado = (f) => (t) => ({
	...EM_PE,
	inc: 1.5 * Math.sin(t * 1.3 + f),
	cab: 6 * Math.sin(t * .8 + f)
});
const leva$1 = (f) => (t) => ({
	...andando(t * 5 + f, 1),
	bd: [128, 188]
});
const POVO = [
	{
		x: -2.7,
		z: 6.4,
		h: 1.72,
		r: {
			saia: .24,
			listras: 3,
			cabelo: "pano"
		},
		p: conversa(1, 0),
		some: 1.5
	},
	{
		x: -1.1,
		z: 6.6,
		h: 1.76,
		r: {
			saia: .1,
			listras: 1,
			cabelo: "curto"
		},
		p: conversa(-1, 1),
		some: 3
	},
	{
		x: 3.6,
		z: 7.4,
		h: 1.7,
		r: {
			saia: .24,
			listras: 2,
			jarro: true
		},
		p: leva$1(0),
		some: 4
	},
	{
		x: -6.2,
		z: 9.6,
		h: 1.1,
		r: {
			crianca: true,
			saia: .1,
			cabelo: "solto"
		},
		p: parado(2),
		some: 4.7
	},
	{
		x: 1.9,
		z: 10.4,
		h: 1.74,
		r: {
			saia: .12,
			listras: 2,
			cabelo: "curto"
		},
		p: parado(1),
		some: 5.2
	},
	{
		x: -7.6,
		z: 13,
		h: 1.7,
		r: {
			saia: .25,
			listras: 3,
			cabelo: "coque"
		},
		p: conversa(1, 2),
		some: 5.6
	},
	{
		x: -3,
		z: 13.6,
		h: 1.7,
		r: {
			saia: .1,
			listras: 1
		},
		p: parado(4),
		some: 5.95
	},
	{
		x: 7.4,
		z: 11.2,
		h: 1.68,
		r: {
			saia: .22,
			listras: 1,
			cabelo: "solto"
		},
		p: parado(5),
		some: 6.25
	},
	{
		x: 2.8,
		z: 16,
		h: 1.72,
		r: {
			saia: .2,
			listras: 2
		},
		p: conversa(-1, 3),
		some: 6.5
	},
	{
		x: -6,
		z: 17,
		h: 1.75,
		r: {
			saia: .08,
			cabelo: "pano"
		},
		p: parado(3),
		some: 6.75
	},
	{
		x: -2,
		z: 21,
		h: 1.7,
		r: {
			saia: .24,
			listras: 3
		},
		p: leva$1(2),
		some: 7
	},
	{
		x: 2.6,
		z: 25,
		h: 1.7,
		r: { saia: .12 },
		p: parado(6),
		some: 7.25
	}
];
const giro = (t) => .05 * t + .62 * Math.max(0, Math.min(t, 8.6) - 2) ** 1.7 * .16 + (t > 8.6 ? .55 * (1 - Math.exp(-(t - 8.6) * 1.6)) : 0);
const esvazia = (t) => {
	const era = suave((t - 2.4) / 7);
	const vel = (giro(t + .05) - giro(t - .05)) / .1;
	const ex = POVO.filter((p) => t < p.some).map((p) => ({
		x: p.x,
		z: p.z,
		h: p.h,
		p: p.p(t),
		r: p.r
	}));
	const tv = t + 2.2 * Math.max(0, t - 3);
	const { cena: c, L, canto } = cidade3d(tv, {
		p: [
			-.9,
			4.9 + .12 * t,
			-3.2 - .12 * t
		],
		yaw: 2.5,
		pitch: -3.5,
		f: 62
	}, -99, {
		dano: 1,
		frio: 1 - de(era, .1, .8),
		extra: ex,
		so: true,
		era
	});
	c.g[0].i = [...ceuGira(giro(t), cl(vel * .4, 0, .8)), ...nuvens(20 + t * .6 + 30 * Math.max(0, giro(t) - .2), { k: .9 })];
	const i = [];
	const b = [];
	POVO.forEach((p, n) => {
		const q = L.ponto([
			p.x,
			0,
			p.z
		]);
		if (!q) return;
		const a = p.h * q.k;
		i.push(...desfaz(q.x, q.y, a, n + 20, (t - p.some) / 1.1, n < 3 ? 110 : 40));
		const k = Math.min(salta(t, p.some - .6, p.some - .35), 1 - de(t, p.some + .35, p.some + .55));
		b.push({
			w: ["voce"],
			x: q.x,
			y: q.y - a - 4.6 - (n < 3 ? 1.6 : 0),
			tx: canto.x,
			ty: canto.y - 6,
			s: n < 3 ? 1 : .62,
			k
		});
	});
	c.g.push({ i }, { i: chuva(t + 20, .7 * (1 - de(t, 1.2, 4)), { chao: 34 }) });
	c.b = b;
	const fase = giro(t) * 5.2;
	c.luz = .2 * Math.max(0, Math.sin(fase)) ** 1.5 * de(t, 2.2, 3.4) * (1 - de(t, 8.6, 9.6));
	return c;
};
const mesaVazia = (t) => {
	const c = aMesa(t, 0, {
		falta: [
			(t - 1.35) / 1.2,
			(t - 3.5) / 1.2,
			(t - 4.35) / 1.2
		],
		vela: 1 - de(t, 4.6, 5.6),
		era: suave((t - 4.4) / 2),
		ceu: ceuGira(.3 + t * .5 + .12 * t * t, .1 + .05 * t)
	});
	const k = (a, z) => Math.min(salta(t, a, a + .25), 1 - de(t, z, z + .2));
	c.b = [
		{
			w: ["voce"],
			x: 60,
			y: 1.5,
			tx: 60,
			ty: -14,
			s: 1.05,
			k: k(.7, 1.7)
		},
		{
			w: ["voce"],
			x: 34,
			y: -2.5,
			tx: 50,
			ty: -20,
			s: 1.05,
			k: k(2.9, 3.85)
		},
		{
			w: ["voce"],
			x: 88,
			y: -2.5,
			tx: 70,
			ty: -20,
			s: 1.05,
			k: k(3.75, 4.7)
		}
	];
	c.escuro = .45 * de(t, 4.6, 5.8);
	c.luz = 0;
	return c;
};
const ninguem$1 = (t) => {
	const { cena: c, L } = cidade3d(300 + t, {
		p: [
			1.6,
			2.3,
			.6 + .12 * t
		],
		yaw: 3,
		pitch: 5,
		f: 60
	}, -99, {
		dano: 1,
		frio: 0,
		so: true,
		era: 1
	});
	c.g[0].i = [...ceu(t, {
		ate: 60,
		esc: 1.2,
		anda: .3
	}), ...nuvens(t * 1.6 + 70)];
	const i = [];
	const q = rnd(4040);
	for (let k = 0; k < 34; k++) {
		const y = 34 + q() * 26;
		const x = (q() * 150 + t * (34 + 30 * q())) % 150 - 14;
		const l = 3 + 8 * q();
		i.push({
			p: [
				[x - l, y + .4],
				[x - l * .4, y - .3 * Math.sin(t * 3 + k)],
				[x, y]
			],
			c: true,
			fino: true,
			t: k % 3 ? 4 : 5
		});
	}
	c.g.push({ i });
	const at = [
		L.ponto([
			6.4,
			2.4,
			8.6
		]),
		L.ponto([
			-3.6,
			2.6,
			9
		]),
		L.ponto([
			-1.2,
			3.2,
			12
		])
	].map((p) => p ?? {
		x: 60,
		y: 20
	});
	const u1 = suave((t - .8) / .9);
	const u2 = suave((t - 2) / .7);
	const vai = cl((t - 3.05) / 1.1) ** 2;
	const x = mix(mix(at[0].x, at[1].x, u1), at[2].x, u2) + vai * 8;
	const y = mix(mix(at[0].y, at[1].y, u1), at[2].y, u2) - 5 * Math.sin(u1 * Math.PI) - vai * 62 + .5 * Math.sin(t * 3);
	const olha = 14 * Math.sin(t * 2.6) * (1 - vai);
	c.b = [{
		w: ["voce"],
		x,
		y: Math.max(-40, y),
		tx: x + olha,
		ty: y + 16,
		s: mix(.85, 1.9, vai),
		k: salta(t, .1, .35),
		livre: true
	}];
	return c;
};
const ERMO = (t) => {
	const R = new Risco({
		p: [
			-110,
			18,
			-210
		],
		yaw: -.6,
		pitch: .2,
		f: 74
	});
	const casa = casaDado3d(R, {
		dano: 1,
		frio: 0,
		mini: true
	});
	const pt = R.L.ponto([
		12,
		30,
		125
	]) ?? {
		x: 60,
		y: 20
	};
	const pe = R.L.ponto([
		19,
		0,
		142
	]) ?? {
		x: 60,
		y: 28
	};
	const q = rnd(777);
	const longe = [];
	const mor = (y, a, s) => Array.from({ length: 45 }, (_, k) => [-6 + k * 3, y - a * (.5 + .5 * Math.sin(k * .21 + s) + .25 * Math.sin(k * .57 + s * 2))]);
	const m1 = mor(pe.y - .5, 5, .4);
	longe.push({
		p: m1,
		t: 4
	}, ...casa);
	for (let k = 0; k < 26; k++) {
		const x = pe.x - 26 + k * 2.1 + q();
		const h = .5 + 1.7 * q();
		if (Math.abs(x - pe.x) < 5.5) continue;
		longe.push({
			f: [
				[x, pe.y + .6],
				[x, pe.y - h],
				[x + .6, pe.y - h * .7],
				[x + 1.1, pe.y - h * 1.1],
				[x + 1.5, pe.y + .6]
			],
			k: 0
		}, {
			p: [
				[x, pe.y + .6],
				[x, pe.y - h],
				[x + .6, pe.y - h * .7],
				[x + 1.1, pe.y - h * 1.1],
				[x + 1.5, pe.y + .6]
			],
			fino: true,
			t: 4
		});
	}
	const m2 = mor(pe.y + 3.5, 3, 3.1);
	longe.push({
		f: [
			...m2,
			[126, 64],
			[-6, 64]
		],
		k: 0
	}, {
		p: m2,
		t: 5
	});
	const m3 = mor(pe.y + 9, 2.4, 5.4);
	longe.push({
		f: [
			...m3,
			[126, 64],
			[-6, 64]
		],
		k: 0
	}, {
		f: [
			...m3,
			[126, 64],
			[-6, 64]
		],
		k: .08,
		t: 4
	}, {
		p: m3,
		t: 5
	});
	const cam = (l) => [
		[60 + l * 13, 64],
		[59 + l * 8, 52],
		[63 + l * 4.4, 43],
		[58 + l * 2.2, 37.5],
		[pe.x - 9 + l * 1, pe.y + 6]
	];
	longe.push({
		p: cam(-1),
		c: true,
		t: 5
	}, {
		p: cam(1),
		c: true,
		t: 5
	});
	const perto = [];
	for (let k = 0; k < 80; k++) {
		const y = pe.y + 11 + q() ** .8 * 30;
		const x = q() * 126 - 3;
		const h = .6 + (y - pe.y) * .075 * (.6 + q());
		if (Math.abs(x - 60) < 4 + (y - pe.y) * .32) continue;
		const v = .55 + .35 * Math.sin(t * 2.7 - x * .1 + q() * 2);
		for (const a of [
			-1,
			0,
			1
		]) perto.push({
			p: [
				[x + a * .25, y],
				[x + a * .5 + v * h * .35, y - h * .6],
				[x + a * .8 + v * h, y - h * (1 - Math.abs(a) * .25)]
			],
			c: true,
			fino: true,
			t: y > 50 ? 1 : 5
		});
		if (k % 9 === 0) perto.push({
			f: roda(x, y, h * .5, 7, h * .32),
			k: .4,
			t: 5
		}, {
			p: roda(x, y, h * .5, 7, h * .32),
			fino: true,
			t: 5
		});
	}
	return {
		g: [
			{
				i: [...ceu(t, {
					ate: 60,
					esc: 1.3,
					anda: .3
				}), ...nuvens(t * 1.2 + 90)],
				ferve: 0
			},
			{
				i: longe,
				ferve: 0
			},
			{
				i: perto,
				ferve: 0
			}
		],
		casa: {
			x: pt.x,
			y: pt.y
		}
	};
};
const viajante = (x, y, h, p, v) => [
	...figura(x, y, h, p, {
		saia: .17,
		cabelo: "curto",
		rosto: 2,
		vento: v,
		cheio: .5
	}),
	{
		p: [[x - h * .1, y - h * .76], [x + h * .11, y - h * .46]],
		e: h * .022,
		apaga: true
	},
	{
		f: [
			[x + h * .07, y - h * .5],
			[x + h * .17, y - h * .48],
			[x + h * .165, y - h * .37],
			[x + h * .06, y - h * .38]
		],
		k: 0
	},
	{
		f: [
			[x + h * .07, y - h * .5],
			[x + h * .17, y - h * .48],
			[x + h * .165, y - h * .37],
			[x + h * .06, y - h * .38]
		],
		k: .8
	}
];
// src/ui/conto/boatoviva.ts
const TAU$2 = Math.PI * 2;
const DANO = {
	dano: 1,
	frio: 1
};
const sopro$1 = (t, x) => .2 + .16 * Math.sin(t * 2.6 - x * .1);
const apaga = (i, t = 5) => i.map((q) => q.t === void 0 || q.t < 4 && q.t >= -1 ? {
	...q,
	t
} : q);
const praca$1 = (t, x, z, o = {}) => {
	const c = cidade3d(t, {
		p: [
			x,
			o.y ?? 1.9,
			z
		],
		yaw: o.yaw ?? 0,
		pitch: o.pitch ?? 5,
		f: o.f ?? 62
	}, -99, {
		...DANO,
		so: o.so
	}).cena;
	c.g[0].i = [...ceu(t, {
		ate: 60,
		esc: 1.2,
		anda: .3
	}), ...nuvens(t + 60)];
	return c;
};
const chao$1 = [{
	f: [
		[-4, 52],
		[124, 52],
		[124, 64],
		[-4, 64]
	],
	k: .1,
	t: 4
}];
const P1 = {
	saia: .24,
	listras: 3,
	cabelo: "pano"
};
const P2 = {
	saia: .12,
	listras: 1,
	cabelo: "curto"
};
const P3 = {
	saia: .24,
	listras: 2,
	cabelo: "coque"
};
const P4 = {
	saia: .1,
	listras: 2,
	cabelo: "solto"
};
const conta = (l, t) => ({
	...EM_PE,
	be: l > 0 ? [-16, -10] : [-66, -158],
	bd: l > 0 ? [66, 158] : [16, 10],
	inc: l * (11 + 1.5 * Math.sin(t * 5)),
	cab: l * (4 + 3 * Math.sin(t * 7))
});
const ouve = (l, k) => ({
	...EM_PE,
	inc: -l * 7 * k,
	cab: -l * 5 * k
});
const boca1 = (t) => {
	const c = praca$1(t + 50, -2.4, 8.8, { yaw: 5 });
	const u = salta(t, .35, .8);
	const vira = de(t, 2.45, 2.75);
	const a = figura(42, 86, 72, mistura({ ...EM_PE }, conta(1, t), u), {
		...P1,
		rosto: 1,
		cochicha: u,
		vento: sopro$1(t, 40) * .6
	});
	const b = figura(76, 86, 73, mistura(ouve(1, de(t, .5, 1)), {
		...EM_PE,
		bd: [30, 60],
		inc: 6
	}, vira), {
		...P2,
		rosto: vira > .5 ? 1 : -1,
		vento: sopro$1(t, 76) * .6
	});
	c.g.push({ i: chao$1 }, {
		i: b,
		ferve: 2
	}, {
		i: a,
		ferve: 2
	});
	c.b = [{
		w: ["casa"],
		x: 27,
		y: 0,
		tx: 40,
		ty: 14,
		s: 1.25,
		k: salta(t, .8, 1.1)
	}];
	return c;
};
const boca2 = (t) => {
	const c = praca$1(t + 60, 1.5, 6, { yaw: -4 });
	const u = salta(t, .3, .7);
	const s1 = de(t, 1.7, 2.1);
	const vira = de(t, 2.6, 2.9);
	const a = figura(28, 86, 73, mistura({ ...EM_PE }, conta(1, t), u), {
		...P2,
		rosto: 1,
		cochicha: u,
		vento: sopro$1(t, 28) * .6
	});
	const b = figura(66, 84, 68, {
		...ouve(1, de(t, .5, 1)),
		be: [mix(-14, -48, s1), mix(-6, -166, s1)],
		bd: [mix(14, 48, s1), mix(6, 166, s1)]
	}, {
		...P3,
		rosto: -1,
		vento: sopro$1(t, 66) * .6
	});
	const d = figura(96, 86, 71, {
		...ouve(1, .6),
		inc: mix(-9, 8, vira),
		cab: 0
	}, {
		...P4,
		rosto: vira > .5 ? 1 : -1,
		vento: sopro$1(t, 96) * .6
	});
	c.g.push({ i: chao$1 }, {
		i: d,
		ferve: 2
	}, {
		i: b,
		ferve: 2
	}, {
		i: a,
		ferve: 2
	});
	c.b = [{
		w: ["acender", "casa"],
		x: 32,
		y: -1,
		tx: 27,
		ty: 13,
		s: 1.35,
		k: salta(t, .6, .9),
		n: t < 1.15 ? 1 : 9
	}];
	return c;
};
const boca3 = (t) => {
	const q = rnd(2024);
	const ex = [];
	const RODAS = [
		[
			-7.4,
			6.5,
			2
		],
		[
			-2.6,
			5,
			3
		],
		[
			3.4,
			5.2,
			2
		],
		[
			-4.4,
			11,
			3
		],
		[
			3.2,
			15.5,
			2
		],
		[
			-7.6,
			14,
			2
		],
		[
			-2.4,
			17.5,
			3
		],
		[
			3.4,
			21.5,
			2
		],
		[
			-6.6,
			23.5,
			3
		],
		[
			-2.8,
			27,
			2
		],
		[
			7.9,
			6.4,
			2
		]
	];
	RODAS.forEach(([x, z, n], k) => {
		for (let m = 0; m < n; m++) {
			const a = m / n * TAU$2 + k;
			const l = Math.cos(a) > 0 ? -1 : 1;
			const fala = Math.sin(t * 3 + k * 1.7 + m * 2.2) > 0;
			ex.push({
				x: x + Math.cos(a) * .62,
				z: z + Math.sin(a) * .4,
				h: 1.55 + q() * .25,
				p: fala ? conta(l, t + k) : ouve(l, 1),
				r: { ...[
					P1,
					P2,
					P3,
					P4
				][Math.floor(q() * 4)] }
			});
		}
	});
	const { cena: c, L } = cidade3d(70 + t * .2, {
		p: [
			-.8,
			8.6 + .5 * t,
			-7.5 - .5 * t
		],
		yaw: 2,
		pitch: -8.5,
		f: 62
	}, -99, {
		...DANO,
		extra: ex,
		so: true
	});
	c.g[0].i = [...ceu(t, {
		ate: 60,
		esc: 1.2,
		anda: .3
	}), ...nuvens(t + 60)];
	const b = [];
	RODAS.forEach(([x, z], k) => {
		const p = L.ponto([
			x,
			2.1,
			z
		]);
		const t0 = .25 + .17 * (k * 5 % 11);
		if (p) b.push({
			w: [
				["casa"],
				["acender"],
				["acender", "casa"]
			][k % 3],
			x: p.x,
			y: p.y - 4.6,
			tx: p.x,
			ty: p.y + .6,
			s: .52,
			k: salta(t, t0, t0 + .28)
		});
	});
	const g = salta(t, 2.5, 2.85);
	b.push({
		w: [
			"alguem",
			"acender",
			"casa"
		],
		x: 33,
		y: 5 - 1.4 * de(t, 2.6, 5),
		tx: 44,
		ty: 30,
		s: 1.7,
		k: g,
		n: t < 2.95 ? 1 : t < 3.3 ? 2 : 9
	});
	c.b = g > 0 ? b.map((m, i) => i < b.length - 1 ? {
		...m,
		frio: true
	} : m) : b;
	return c;
};
const ESPERAM = [
	{
		x: 8,
		h: 44,
		r: { ...P3 }
	},
	{
		x: 25,
		h: 48,
		r: { ...P2 }
	},
	{
		x: 74,
		h: 46,
		r: { ...P1 }
	},
	{
		x: 92,
		h: 49,
		r: { ...P4 }
	},
	{
		x: 111,
		h: 45,
		r: {
			...P2,
			cabelo: "coque"
		}
	}
];
const laje = (y) => {
	const top = [
		[8, y],
		[112, y],
		[128, y + 12],
		[-8, y + 12]
	];
	const z = [];
	for (let n = 0; n <= 56; n++) z.push([-8 + n * 2.43, y + 13.2 + (n % 2 ? 1.6 : 0)]);
	return [
		{
			f: top,
			k: 0
		},
		{
			f: top,
			k: .3,
			t: 5
		},
		{
			p: [...top, top[0]],
			e: .8
		},
		{
			f: [
				[-8, y + 12],
				[128, y + 12],
				[128, y + 34],
				[-8, y + 34]
			],
			k: 0
		},
		{
			f: [
				[-8, y + 12],
				[128, y + 12],
				[128, y + 17],
				[-8, y + 17]
			],
			k: .12,
			t: 5
		},
		{
			p: z,
			fino: true
		},
		{
			p: roda(60, y + 6.4, 17, 24, 3.4),
			t: 5
		}
	];
};
const solta3 = (a, k, pol = false) => pol ? a.map(([x, y, z], n) => [
	x + .1 * k * (n + 1),
	y - .02 * k,
	z + .09 * k * (n + 1)
]) : a.map(([p, q, r, s]) => [
	p - 24 * k,
	q - 22 * k,
	r - 12 * k,
	s * (1 + k)
]);
const pega = (t) => {
	const c = praca$1(t + 80, 6.5, 3.4, {
		so: true,
		yaw: -9
	});
	const vai = suave((t - .8) / 1.1);
	const sobe = suave((t - 2.25) / 1.2);
	const Y = 34;
	const gente = ESPERAM.flatMap((p, n) => figura(p.x, 64 + .25 * Math.sin(t * 1.8 + n), p.h, {
		...EM_PE,
		inc: p.x < 60 ? 3 : -3,
		cab: (p.x < 60 ? 1 : -1) * 4 * vai
	}, {
		...p.r,
		rosto: 0,
		vento: sopro$1(t, p.x) * .4
	}));
	const fecha = de(t, 1.75, 2.15);
	const co = [mix(74, mix(85, 80, sobe), vai), mix(66, mix(60, 50, sobe), vai)];
	const S = 8.2;
	const dx = mix(60.5, 66, sobe);
	const dy = mix(36.5, 17.5, sobe);
	const E = gz(-16 * sobe);
	const M = junta$1(E, DE_LADO$1.m);
	const DADO_M = junta$1(E, DE_LADO$1.d);
	const [mx, my] = poeEm(mix(86, dx, vai), mix(62, dy, vai), S, M, DE_LADO$1.p);
	const pos = {
		x: dx,
		y: dy,
		z: vez(M, DE_LADO$1.p)[2] * S,
		s: MEIA_ARESTA * S,
		m: DADO_M
	};
	const D = vai > .02 ? [] : dado(pos.x, pos.y, pos.s, pos.m);
	const mm = vai > .02 ? maoViva(mx, my, S, {
		m: M,
		dedos: solta3(DE_LADO$1.dedos, 1 - fecha),
		pol: solta3(DE_LADO$1.pol, 1 - fecha, true),
		manga: 0,
		solto: pos
	}) : [];
	const pul = ondeFica(mx, my, S, M, [
		0,
		-1.12,
		0
	]);
	const pele = vai > .02 ? [tubo([
		[
			co[0],
			co[1],
			3
		],
		[
			mix(co[0], pul[0], .4),
			mix(co[1], pul[1], .4),
			2.6
		],
		[
			pul[0],
			pul[1],
			.215 * S
		]
	])] : [];
	const pano = vai > .02 ? [tubo([
		[
			55,
			49,
			7.2
		],
		[
			mix(58, co[0], .55),
			mix(52, co[1], .55),
			5.4
		],
		[
			co[0],
			co[1],
			4.6
		]
	]), tubo([[
		co[0],
		co[1],
		4.6
	], [
		mix(co[0], pul[0], .24),
		mix(co[1], pul[1], .24),
		4.3
	]])] : [];
	c.g.push({
		i: gente,
		ferve: 3
	}, {
		i: laje(Y),
		ferve: 0
	}, {
		i: D,
		ferve: 4
	}, {
		i: costas(41, 24 + .3 * Math.sin(t * 1.7), 9.6, {
			cab: 7 * vai - 3 * sobe,
			cabelo: "curto",
			bordado: 1,
			vento: .12 + .06 * Math.sin(t * 1.6),
			t,
			pano,
			pele
		}),
		ferve: 2
	}, {
		i: mm,
		ferve: 3,
		treme: .05
	});
	return c;
};
const para = (t) => {
	const solto = Math.min(t, 1.25);
	const c = praca$1(90 + solto, 6.5, 6.2, {
		y: 2.6,
		so: true,
		yaw: -15
	});
	c.g[0].i = [...ceu(solto, {
		ate: 60,
		esc: 1.2,
		anda: .3
	}), ...nuvens(solto + 60)];
	const vem = de(t, 0, .6);
	const sac = t > .6 && t < 1.25 ? Math.sin((t - .6) * 19) * (1 - (t - .6) / .65) : 0;
	const treme = t > 1.25 ? .32 * Math.sin(t * 31) * de(t, 1.4, 2.4) * (1 - de(t, 3.6, 4.2)) : 0;
	const desce = suave((t - 3.7) / 1.1);
	const y = mix(68, 27, vem) + sac * 2.2 + desce * 48;
	const gente = ESPERAM.flatMap((p, n) => figura(p.x, 75 + .4 * Math.sin(solto * 2 + n), p.h * 1.2, {
		...EM_PE,
		inc: p.x < 60 ? 4 : -4,
		cab: (p.x < 60 ? -1 : 1) * 5
	}, {
		...p.r,
		rosto: 0,
		vento: sopro$1(solto, p.x) * .4
	}));
	const k = 1 + .16 * suave((t - 1.2) / 2.6);
	const hx = 60 + sac + treme;
	const hy = y + treme * .4;
	const E = gz(-sac * 5 - treme * 2);
	const i = maoViva(hx - 1, hy + 5, 11, {
		m: junta$1(E, ERGUIDA.m),
		dedos: ERGUIDA.dedos,
		pol: ERGUIDA.pol,
		dado: {
			p: ERGUIDA.p,
			s: MEIA_ARESTA,
			m: junta$1(E, ERGUIDA.d)
		}
	});
	c.g.push({
		i: apaga(gente, 5),
		ferve: t > 1.25 ? 0 : 3
	}, {
		i,
		ferve: t > 1.25 ? 3 : 2,
		esc: [
			k,
			60,
			34
		]
	});
	if (t > 1.25) for (const g of c.g.slice(1, 4)) g.ferve = 0;
	return c;
};
const devolve = (t) => {
	const X = 60;
	const Y = 39;
	const S = 4.4;
	const bx = suave(t / 1.3);
	const solta = de(t, 1.55, 2);
	const vai = suave((t - 2) / 1.1);
	const dy = mix(-30, 0, bx);
	const mesa = [];
	const top = [
		[-6, 33],
		[126, 33],
		[140, 64],
		[-20, 64]
	];
	mesa.push({
		f: top,
		k: 0
	}, {
		f: top,
		k: .24,
		t: 5
	}, {
		p: [[-6, 33], [126, 33]],
		e: .9
	});
	const z1 = [];
	for (let n = 0; n <= 64; n++) z1.push([-6 + n * 2.06, 34.6 + (n % 2 ? 1.5 : 0)]);
	mesa.push({
		p: z1,
		fino: true,
		t: 1
	}, {
		p: [[-7, 37.2], [127, 37.2]],
		fino: true,
		t: 1
	}, {
		p: roda(X, 47, 31, 30, 8.5),
		e: .5,
		t: 5
	}, {
		p: roda(X, 47, 28.5, 30, 7.6),
		fino: true,
		t: 5
	});
	mesa.push({
		f: roda(63, 49, 13 * (.5 + .5 * bx), 18, 3),
		k: 0
	});
	const olha = (n) => de(t, 2.1 + n * .12, 2.5 + n * .12);
	const gente = ESPERAM.concat([{
		x: 44,
		h: 44,
		r: { ...P4 }
	}]).flatMap((p, n) => figura(p.x, 58, p.h * 1.18, {
		...EM_PE,
		inc: p.x < 60 ? 5 : -5,
		cab: (n % 2 ? 1 : -1) * 8 * olha(n)
	}, {
		...p.r,
		rosto: olha(n) > .5 ? n % 2 ? 1 : -1 : 0
	}));
	const c = praca$1(95, 6.5, 6.4, {
		y: 2.4,
		so: true,
		yaw: -15
	});
	const H = S / MEIA_ARESTA;
	const E = gz(-14 * (1 - bx));
	const M = junta$1(gz(6 * vai), junta$1(E, DE_LADO$1.m));
	const dx = X + 14 * (1 - bx);
	const [mx, my] = poeEm(dx + 30 * vai + 2 * solta, Y + dy + 34 * vai + 1 * solta, H, M, DE_LADO$1.p);
	const mm = maoViva(mx, my, H, {
		m: M,
		dedos: solta3(DE_LADO$1.dedos, solta),
		pol: solta3(DE_LADO$1.pol, solta, true),
		manga: 1,
		solto: {
			x: dx,
			y: Y + dy,
			z: vez(M, DE_LADO$1.p)[2] * H,
			s: S,
			m: junta$1(E, DE_LADO$1.d)
		}
	});
	c.g.push({
		i: apaga(gente, 5),
		ferve: 3
	}, {
		i: mesa,
		ferve: 0
	}, {
		i: mm,
		ferve: 4,
		treme: .05
	});
	return c;
};
const olhaACasa = (t) => {
	const c = cidade3d(100 + t * .2, {
		p: [
			3.5,
			7,
			62 + .6 * t
		],
		yaw: 8,
		pitch: 12,
		f: 78
	}, -99, {
		...DANO,
		so: true
	}).cena;
	c.g[0].i = [...ceu(t, {
		ate: 60,
		esc: 1.4,
		anda: .4
	}), ...nuvens(t + 64)];
	const v = .35 + .18 * Math.sin(t * 2.1);
	const u = suave((t - .5) / 1.5);
	const g = [];
	for (const [x, y, R, cab, k] of [
		[
			14,
			44,
			5,
			"coque",
			1
		],
		[
			104,
			45,
			5.2,
			"tranca",
			0
		],
		[
			118,
			41,
			5.6,
			"curto",
			1
		],
		[
			0,
			41,
			5.6,
			"tranca",
			0
		]
	]) g.push({
		i: apaga(costas(x, y, R, {
			cab: (x < 60 ? 14 : -14) * de(t, 1.6 + k * .4, 2.3 + k * .4),
			cabelo: cab,
			bordado: 1,
			vento: v * .6,
			t
		}), 5),
		ferve: 3
	});
	c.g.push(...g, {
		i: costas(60, 33 - 1.6 * u, 9.4, {
			cab: .01 + 3 * Math.sin(t * .8) * u,
			cabelo: "curto",
			bordado: 1,
			vento: v,
			t
		}),
		ferve: 2
	});
	return c;
};
const CERCO = [
	[
		22,
		2,
		4,
		18,
		.7
	],
	[
		99,
		1,
		118,
		16,
		1.25
	],
	[
		12,
		21,
		-6,
		34,
		1.7
	],
	[
		109,
		20,
		128,
		34,
		2.05
	],
	[
		38,
		-3,
		26,
		-14,
		2.35
	],
	[
		82,
		-3,
		95,
		-14,
		2.55
	],
	[
		24,
		36,
		8,
		52,
		2.72
	],
	[
		97,
		37,
		113,
		52,
		2.88
	]
];
const cerco = (t) => {
	const er = ERMO(t);
	const c = { g: er.g };
	const n = CERCO.filter((b) => t > b[4]).length;
	const abre = suave((t - 4) / .7);
	const cai = Math.max(0, t - 4.35);
	const ul = CERCO[Math.max(0, n - 1)];
	const l = n === 0 ? 0 : t > 3.2 ? 0 : ul[0] < 60 ? -1 : 1;
	const me = de(t, 2.7, 3.3);
	const chega = de(t, 0, .75);
	const anda = andando(t * 6.5, 1);
	const pose = mistura(mistura({
		...anda,
		le: [anda.le[0] * .3, anda.le[1] * .3],
		ld: [anda.ld[0] * .3, anda.ld[1] * .3]
	}, {
		...EM_PE,
		cab: l * 9,
		inc: -l * 5 * cl(n / 4)
	}, chega), {
		le: [-20, 6],
		ld: [20, -6],
		be: [-60, 172],
		bd: [60, -172],
		inc: 0,
		cab: 6
	}, me * (1 - de(cai, 0, .2)));
	const po = cai > 0 ? mistura(pose, {
		le: [-34, -60],
		ld: [40, 70],
		be: [-140, -160],
		bd: [138, 165],
		inc: 8
	}, de(cai, 0, .25)) : pose;
	const y = 51;
	const g = [];
	const boca = [];
	if (t > 3.6) {
		const q = rnd(99);
		const kk = de(t, 3.6, 4.2);
		for (let k = 0; k < 11; k++) {
			const a = k / 11 * TAU$2 + q() * .4;
			const p = [[60, y]];
			for (let m = 1; m <= 4; m++) p.push([60 + Math.cos(a + (q() - .5) * .4) * m * 6.5 * kk, y + Math.sin(a + (q() - .5) * .4) * m * 1.9 * kk]);
			boca.push({
				p,
				e: 1,
				apaga: true
			}, {
				p,
				fino: true
			});
		}
		if (abre > 0) {
			const r = roda(60, y, 19 * abre, 26, 5.4 * abre).map(([a, b], k) => [a + .8 * Math.sin(k * 5), b + .3 * Math.cos(k * 7)]);
			boca.push({
				f: r,
				k: 0
			}, {
				p: r,
				e: .9
			});
			const r2 = roda(60, y + 1.6 * abre, 17.6 * abre, 26, 4.6 * abre);
			boca.push({
				p: r2.slice(7, 21),
				fino: true,
				t: 5
			});
		}
	}
	g.push({
		i: boca,
		ferve: 3
	});
	const fig = viajante(60, 51.6, 37, po, .35 + .2 * Math.sin(t * 2.7));
	const k = Math.max(.03, 1 - cai * 1.35);
	if (cai < .72) g.push({
		i: fig,
		ferve: 2,
		esc: [
			k,
			60,
			52.5
		],
		dy: cai > 0 ? 4 * cai : 0
	});
	c.g.push(...g);
	c.b = CERCO.map(([x, yy, tx, ty, t0], m) => {
		const k = Math.min(salta(t, t0, t0 + .25), 1 - de(t, 4.05 + m * .03, 4.25 + m * .03));
		if (m === 0) {
			const u = suave((t - .05) / .85);
			return {
				w: ["voce"],
				x: mix(er.casa.x, x, u),
				y: mix(er.casa.y - 2, yy, u) - 9 * Math.sin(u * Math.PI),
				tx: mix(er.casa.x, tx, u),
				ty: mix(er.casa.y + 6, ty, u),
				s: mix(.42, 1.05, u),
				k: t > 4 ? k : salta(t, 0, .2)
			};
		}
		return {
			w: ["voce"],
			x: x + (60 - x) * .1 * de(t, 2.4, 3.6),
			y: yy + (25 - yy) * .06 * de(t, 2.4, 3.6),
			tx,
			ty,
			s: 1.05 + m % 3 * .14,
			k
		};
	});
	c.escuro = .5 * de(t, 2.4, 4.4);
	return c;
};
const poco = (t) => {
	const D = 3.2 + 3.1 * t + 3.4 * t * t;
	const cx = 60 + 1.2 * Math.sin(t * 1.7) * Math.exp(-t * .3);
	const cy = 25;
	const R = 62;
	const g = [];
	const boca = Math.max(3.1, R / D);
	const q = rnd(7);
	const i = [];
	for (let n = 0; n < 60; n++) {
		const d = D - n * 1.15;
		if (d < .5) break;
		const r = R / d;
		const of = q();
		if (r < boca + .15 || r > 90) continue;
		const t0 = d > 14 ? 4 : d > 6 ? 5 : 1;
		i.push({
			p: roda(cx, cy, r, Math.min(56, 18 + Math.round(r))).map(([a, b], k) => [a + .012 * r * Math.sin(k * 5 + n), b + .012 * r * Math.cos(k * 3 + n)]),
			t: t0,
			fino: d > 3.5,
			e: Math.min(1, 1.5 / d)
		});
		const r2 = R / Math.max(.42, d - 1.15);
		for (let k = 0; k < 12; k++) {
			const a = (k + of) / 12 * TAU$2;
			if (r2 - r > .7) i.push({
				p: [[cx + Math.cos(a) * r, cy + Math.sin(a) * r], [cx + Math.cos(a) * r2, cy + Math.sin(a) * r2]],
				fino: true,
				t: t0
			});
		}
	}
	g.push({
		f: roda(cx, cy, boca, 30),
		k: 1,
		t: 3
	}, {
		p: roda(cx, cy, boca, 30),
		e: Math.max(.35, boca * .05)
	});
	const raios = [];
	for (let k = 0; k < 16; k++) {
		const a = k / 16 * TAU$2 + .1 * Math.sin(t + k);
		const r1 = boca * (1.5 + .7 * q() + .12 * Math.sin(t * 3 + k));
		raios.push({
			p: [[cx + Math.cos(a) * boca * 1.15, cy + Math.sin(a) * boca * 1.15], [cx + Math.cos(a) * r1, cy + Math.sin(a) * r1]],
			fino: true,
			t: 5
		});
	}
	const po = [];
	for (let k = 0; k < 60; k++) {
		const a = q() * TAU$2;
		const u = (q() + t * (.5 + .7 * q())) % 1;
		const r = boca + u * u * 80 * (.4 + q() * .6);
		po.push({
			p: [[cx + Math.cos(a) * r, cy + Math.sin(a) * r], [cx + Math.cos(a) * r * (1.05 + .1 * u), cy + Math.sin(a) * r * (1.05 + .1 * u)]],
			fino: true,
			t: k % 3 ? 5 : 1
		});
	}
	const h = 15 + 5 * t + 1.6 * t ** 3;
	const x = cx + 1.5 * t + 1.6 * t * t;
	const y = cy + 2 * t + 1.7 * t * t;
	const fig = [];
	if (t < 3.5) {
		const s = Math.sin(t * 5);
		const f = figura(0, 0, h, {
			le: [-38 + 8 * s, -74],
			ld: [44 + 6 * s, 82],
			be: [-122 - 10 * s, -150],
			bd: [128 - 8 * s, 158],
			inc: 0,
			cab: 8 * s
		}, {
			saia: .17,
			cabelo: "curto",
			rosto: 2,
			vento: .7 * s,
			cheio: .5
		});
		const a = -.5 + t * .95;
		const w = ([px, py]) => {
			const m = px;
			const n = py + h * .55;
			return [x + m * Math.cos(a) - n * Math.sin(a), y + m * Math.sin(a) + n * Math.cos(a)];
		};
		for (const it of f) if ("p" in it && !it.apaga && it.e) fig.push({
			p: it.p.map(w),
			e: it.e * 2.1,
			apaga: true,
			c: it.c
		});
		for (const it of f) fig.push("dot" in it ? {
			...it,
			dot: [...w([it.dot[0], it.dot[1]]), it.dot[2]]
		} : "f" in it ? {
			...it,
			f: it.f.map(w)
		} : "rel" in it ? it : {
			...it,
			p: it.p.map(w)
		});
	}
	const some = de(t, 3.2, 4.6);
	const gs = [];
	if (some < .99) gs.push({
		i: i.filter((_, k) => k * 37 % 100 >= some * 100),
		ferve: 2
	}, { i: po.filter((_, k) => k * 37 % 100 >= some * 100) });
	gs.push({
		i: raios.filter((_, k) => k * 37 % 100 >= some * 100),
		ferve: 2
	}, {
		i: g,
		ferve: 3
	}, {
		i: fig,
		ferve: 2
	});
	return {
		g: gs,
		escuro: cl(.25 + t * .28)
	};
};
// src/ui/conto/leiviva.ts
const TAU$1 = Math.PI * 2;
const sopro = (t, x) => .2 + .16 * Math.sin(t * 2.6 - x * .1);
const A = {
	saia: .1,
	listras: 2,
	cabelo: "curto",
	rosto: 1
};
const B = {
	saia: .24,
	listras: 3,
	cabelo: "coque",
	rosto: -1
};
const corda = (a, c, b) => {
	const p = [
		0,
		.25,
		.5,
		.75,
		1
	].map((u) => [mix(a[0], c[0], u), mix(a[1], c[1], u) + Math.sin(u * Math.PI) * b]);
	return [{
		p,
		c: true,
		e: .9,
		apaga: true
	}, {
		p,
		c: true,
		e: .42
	}];
};
const praca = (t, x = 6.5, z = 1.2, y = 1.9, yaw = 0) => {
	const c = cidade3d(t, {
		p: [
			x,
			y,
			z
		],
		yaw,
		pitch: 3,
		f: 62
	}).cena;
	c.g[0].i = [...ceu(t, {
		ate: 60,
		esc: 1.2,
		anda: .3
	}), ...nuvens(t + 24)];
	return c;
};
const chao = (y) => ({
	f: [
		[-4, y],
		[124, y],
		[124, 62],
		[-4, 62]
	],
	k: .12,
	t: 4
});
const sombra = (x, y, w) => ({
	f: roda(x, y, w, 14, w * .13),
	k: .4,
	t: 4
});
const briga = (t) => {
	const c = praca(t + 3);
	const y = 57;
	const para = de(t, 3.5, 3.9);
	const px = Math.sin(t * 3.1) * (1 - para);
	const cb = cabra(60, 56, 11.5, 1, t, px, .25 * (1 - para));
	const i = [
		chao(50),
		sombra(60, 56.4, 12),
		sombra(21, y, 9),
		sombra(101, y, 9)
	];
	const puxaA = {
		le: [-34, -14],
		ld: [30, 6],
		be: [62, 78],
		bd: [70, 92],
		inc: -15 - 7 * px,
		cab: 8
	};
	const puxaB = {
		le: [-30, -6],
		ld: [34, 14],
		be: [-70, -92],
		bd: [-62, -78],
		inc: 15 - 7 * px,
		cab: -8
	};
	const oA = {
		...EM_PE,
		bd: [40, 60],
		cab: 4
	};
	const oB = {
		...EM_PE,
		be: [-40, -60],
		cab: -4
	};
	const ax = 21 - 2.2 * px;
	const bx = 101 - 2.2 * px;
	const pA = mistura(puxaA, oA, para);
	const pB = mistura(puxaB, oB, para);
	i.push(...cb.i);
	i.push({
		p: [[cb.pesc[0] - 3, cb.pesc[1] - 1.2], [cb.pesc[0] + 1.6, cb.pesc[1] + 2]],
		e: .8,
		apaga: true
	}, {
		p: [[cb.pesc[0] - 3, cb.pesc[1] - 1.2], [cb.pesc[0] + 1.6, cb.pesc[1] + 2]],
		e: .5
	});
	const hA = [];
	const hB = [];
	const fig = [...figura(ax, y, 40, pA, {
		...A,
		vento: sopro(t, ax)
	}, hA), ...figura(bx, y, 40, pB, {
		...B,
		vento: sopro(t, bx)
	}, hB)];
	const mA = hA[1];
	const mB = hB[0];
	i.push(...corda(mA, [cb.pesc[0] - 1.5, cb.pesc[1]], .6 + 4 * para + Math.max(0, -px) * 2), ...corda(mB, [cb.pesc[0] + .6, cb.pesc[1]], .6 + 4 * para + Math.max(0, px) * 2));
	const q = rnd(Math.floor(t * 12) + 5);
	if (para < .5) for (let k = 0; k < 9; k++) i.push({
		dot: [
			(k % 2 ? ax - 6 : bx + 6) + (q() - .5) * 9,
			y - q() * 2.4,
			.3 + q() * .3
		],
		t: 5
	});
	c.g.push({
		i,
		ferve: 2
	}, {
		i: fig,
		ferve: 2
	});
	c.b = [{
		w: ["eu"],
		x: 34,
		y: 1.5 + px * .4,
		tx: 24,
		ty: 14,
		s: 1.05,
		k: salta(t, .5, .8) * (1 - de(t, 3.5, 3.65))
	}, {
		w: ["eu"],
		x: 87,
		y: 3 - px * .4,
		tx: 98,
		ty: 14,
		s: 1.05,
		k: salta(t, 1.3, 1.6) * (1 - de(t, 3.5, 3.65))
	}];
	return c;
};
const RODA = [
	{
		x: 3,
		h: 50,
		r: {
			...A,
			cabelo: "pano"
		}
	},
	{
		x: 24,
		h: 56,
		r: { ...A }
	},
	{
		x: 97,
		h: 54,
		r: { ...B }
	},
	{
		x: 118,
		h: 50,
		r: {
			...B,
			cabelo: "solto"
		}
	}
];
const emVolta = (t, olha, y = 74, k = 1) => RODA.flatMap((p, n) => figura(p.x, y + .5 * Math.sin(t * 2 + n), p.h * k, {
	...EM_PE,
	inc: (p.x < 60 ? 5 : -5) + 1.5 * Math.sin(t * 1.3 + n),
	cab: (p.x < 60 ? -1 : 1) * olha
}, {
	...p.r,
	vento: sopro(t, p.x) * .5
}));
const longe = (i, t = 5) => i.map((q) => q.t === void 0 || q.t < 4 && q.t >= -1 ? {
	...q,
	t
} : q);
const S_MAO = 11;
const sacode = (t, passo) => {
	const c = praca(t + 7, 6.5, 6.2, 2.6, -15);
	const vai = de(t, 0, .35);
	const forca = cl((t - .35) / .5);
	const sac = t < 1.75 ? Math.sin(t * 19) * forca : 0;
	const cai = de(t, 1.7, 1.9);
	const sobe = salta(t, 1.9, 2.15);
	const y = mix(66, 28, vai) + sac * 2.1 + cai * 7 - sobe * 17;
	const x = 60 + sac * 1.1;
	const abre = de(t, 1.96, 2.12);
	const E = junta$1(gz(-sac * 7), gx(cai * 8));
	const LARGA = 1.96;
	const M = junta$1(E, ERGUIDA.m);
	const aberta = junta$1(gz(0), junta$1(gy(-14), gx(6)));
	const mao = (q) => abre > 0 ? gira$1(q, aberta, abre) : q;
	const px = x - 1;
	const py = y + 5;
	const [ex, ey] = ondeFica(px, py, S_MAO, M, ERGUIDA.p);
	const voo = Math.max(0, t - LARGA);
	const sai = {
		x: ex,
		y: ey - voo * 190,
		z: vez(M, ERGUIDA.p)[2] * S_MAO + voo * 40,
		s: S_MAO * MEIA_ARESTA + voo * 14,
		m: voo > 0 ? junta$1(gx(voo * 60), junta$1(gz(-sac * 7 + voo * 40), junta$1(ERGUIDA.d, gy(voo * 700)))) : junta$1(E, ERGUIDA.d)
	};
	const i = maoViva(px, py, S_MAO, {
		m: mao(M),
		dedos: mistura3(ERGUIDA.dedos, ABERTA, abre),
		pol: mistura3(ERGUIDA.pol, POL_ABERTO, abre),
		solto: sai
	});
	const r = [];
	if (forca > .5 && t < 1.75) for (const l of [-1, 1]) for (let k = 0; k < 3; k++) r.push({
		p: [
			-.35,
			0,
			.35
		].map((a) => [x + l * Math.cos(a) * (10.5 + k * 2.6 + sac), y + 3 + Math.sin(a) * (10.5 + k * 3)]),
		c: true,
		fino: k > 0,
		e: .6,
		t: k > 1 ? 5 : 1
	});
	if (voo > 0) for (let k = 0; k < 7; k++) r.push({
		p: [[x - 9 + k * 3, y - 14 - k % 3 * 3], [x - 9 + k * 3, y - 22 - voo * 60 - k % 2 * 5]],
		fino: true,
		reto: true
	});
	c.g.push({
		i: longe(emVolta(t, 6 + 16 * sobe, 77, 1.1)),
		ferve: 3
	}, { i: r }, {
		i,
		ferve: 2
	});
	return c;
};
const noAr = (t) => {
	const u = t / 2.6;
	const h = 4 * u * (1 - u);
	const v = 1 - 2 * u;
	const q = rnd(818);
	const r = [];
	for (let k = 0; k < 40; k++) {
		const x = q() * 124 - 2;
		const f = .5 + q();
		const y = ((q() * 90 + h * 120 * f) % 90 + 90) % 90 - 20;
		const l = Math.abs(v) ** 1.5 * 13 * f;
		if (l > 1.2) r.push({
			p: [[x, y - l / 2], [x, y + l / 2]],
			fino: true,
			reto: true,
			t: f > 1.1 ? 1 : 4
		});
		else r.push({
			dot: [
				x,
				y,
				.2 + .14 * f
			],
			t: f > 1 ? 2 : 5
		});
	}
	const s = 15.5 + 3.5 * h;
	const y = mix(52, 21, Math.pow(h, .7)) - (u > .5 ? 0 : 0);
	const g = 560 * (u - .5) - 130 * Math.sin((u - .5) * TAU$1);
	const m = giro$1(42 + 26 * h, 25 + g, 58 * Math.sin(u * TAU$1 * .9 + .6));
	const brilho = [];
	if (h > .9) for (let k = 0; k < 8; k++) {
		const a = k / 8 * TAU$1 + t * .4;
		brilho.push({
			p: [[60 + Math.cos(a) * 33, y + Math.sin(a) * 30], [60 + Math.cos(a) * (36 + 3 * (k % 2)), y + Math.sin(a) * (33 + 3 * (k % 2))]],
			e: .4,
			t: 1
		});
	}
	const g2 = [];
	for (let k = 0; k < 9; k++) {
		const x = 4 + k * 14 + 3 * Math.sin(k * 4.1);
		const yy = 53 + 2 * Math.sin(k * 2.7) + 5 * h;
		g2.push(...figura(x, yy + 24, 32, {
			...EM_PE,
			inc: (60 - x) * .06,
			cab: (60 - x) * .16,
			be: k % 3 === 0 ? [-150, -168] : [-14, -6],
			bd: k % 4 === 1 ? [152, 170] : [14, 6]
		}, {
			cabelo: [
				"curto",
				"coque",
				"pano",
				"solto"
			][k % 4],
			listras: 1
		}));
	}
	return {
		g: [
			{
				i: r,
				ferve: 0
			},
			{
				i: longe(g2, 5),
				ferve: 3
			},
			{ i: brilho },
			{
				i: dado(60 + 2 * Math.sin(u * 6), y, s, m),
				ferve: 2,
				treme: .1
			}
		],
		luz: .05 * h
	};
};
const QUEDA = [
	.42,
	1.12,
	1.56,
	1.82
];
const naLaje = (t, passo) => {
	const X = 60;
	const Y = 36.5;
	const S = 10.8;
	let alt = 0;
	let toque = 9;
	if (t < QUEDA[0]) alt = 78 * (1 - (t / QUEDA[0]) ** 2);
	else for (let k = 0; k < 3; k++) if (t >= QUEDA[k] && t < QUEDA[k + 1]) {
		const u = (t - QUEDA[k]) / (QUEDA[k + 1] - QUEDA[k]);
		alt = [
			21,
			7,
			2
		][k] * 4 * u * (1 - u);
	}
	for (const b of QUEDA.slice(0, 3)) if (t >= b) toque = t - b;
	const k = 1 - suave((t - QUEDA[0]) / 2);
	const m = giro$1(27, -32 - 620 * k * k, 70 * k * Math.cos(t * 13));
	const x = X + mix(-15, 0, suave(t / 1.8));
	const y = Y - alt;
	const mesa = [];
	const top = [
		[-6, 33],
		[126, 33],
		[140, 64],
		[-20, 64]
	];
	mesa.push({
		f: top,
		k: 0
	}, {
		f: top,
		k: .24,
		t: 5
	}, {
		p: [[-6, 33], [126, 33]],
		e: .9
	});
	const z1 = [];
	for (let n = 0; n <= 64; n++) z1.push([-6 + n * 2.06, 34.6 + (n % 2 ? 1.5 : 0)]);
	mesa.push({
		p: z1,
		fino: true,
		t: 1
	}, {
		p: [[-7, 37.2], [127, 37.2]],
		fino: true,
		t: 1
	});
	const q = rnd(404);
	for (let n = 0; n < 34; n++) {
		const a = q() * 130 - 5;
		const b = 39 + q() * 20;
		mesa.push({
			p: [[a, b], [a + (q() - .5) * 5, b + (q() - .5) * 1.6]],
			fino: true,
			t: 4
		});
	}
	mesa.push({
		p: roda(X, 46.5, 31, 30, 8.5),
		e: .5,
		t: 5
	}, {
		p: roda(X, 46.5, 28.5, 30, 7.6),
		fino: true,
		t: 5
	});
	const pes = 1 - cl(alt / 40);
	mesa.push({
		f: roda(x + 3, 47.5, 15 * (.6 + .4 * pes), 18, 3.6 * (.6 + .4 * pes)),
		k: 0
	}, {
		f: roda(x + 3, 47.5, 15 * (.6 + .4 * pes), 18, 3.6 * (.6 + .4 * pes)),
		k: .1,
		t: 4
	});
	const po = [];
	const fz = t < QUEDA[1] ? 1 : t < QUEDA[2] ? .55 : .3;
	if (toque < .6 && t >= QUEDA[0]) {
		const e = 1 - Math.exp(-toque * 7);
		for (let n = 0; n < 16; n++) {
			const a = n / 16 * TAU$1 + .2;
			const r0 = 13 + e * 17 * fz;
			if (toque < .3) po.push({
				p: [[x + Math.cos(a) * r0, 45.5 + Math.sin(a) * r0 * .27], [x + Math.cos(a) * (r0 + 6 * fz * (1 - toque * 3)), 45.5 + Math.sin(a) * (r0 + 6 * fz) * .27]],
				e: .5
			});
			const h = .6 + .8 * Math.abs(Math.sin(n * 7.3));
			const cx = x + Math.cos(a) * (12 + e * 17 * fz * h);
			const cy = 46.5 + Math.sin(a) * (12 + e * 15 * h) * .25 - e * 2.2 * h;
			const rr = (.9 + e * 2.6 * fz) * h;
			for (const [ox, oy, q2] of [
				[
					0,
					0,
					1
				],
				[
					.8,
					.3,
					.6
				],
				[
					-.7,
					.35,
					.65
				]
			]) po.push({
				f: roda(cx + ox * rr, cy + oy * rr, rr * q2, 8, rr * q2 * .75),
				k: .5 * (1 - toque / .6),
				t: n % 3 ? 5 : 0
			});
		}
	}
	const tr = t >= QUEDA[0] ? 1.5 * fz * Math.exp(-toque * 11) : 0;
	const cer = de(t, 2.55, 2.75) * (1 - de(t, 3.1, 3.5));
	const bri = [];
	if (cer > 0) for (let n = 0; n < 10; n++) {
		const a = -Math.PI * (.06 + n / 9 * .88);
		bri.push({
			p: [[X + Math.cos(a) * 21, 32.5 + Math.sin(a) * 19], [X + Math.cos(a) * (21 + 6 * cer), 32.5 + Math.sin(a) * (19 + 6 * cer)]],
			e: .6 * cer,
			t: 2
		});
	}
	const solta = de(t, 2.7, 3.2);
	const gente = RODA.concat([{
		x: 43,
		h: 44,
		r: {
			cabelo: "pano",
			listras: 1
		}
	}, {
		x: 78,
		h: 45,
		r: {
			cabelo: "curto",
			listras: 2
		}
	}]).flatMap((p, n) => figura(p.x, 52 + (n > 3 ? 0 : 6) + 1.4 * solta + .3 * Math.sin(t * 2 + n), p.h, {
		...EM_PE,
		be: [-16, 12],
		bd: [16, -12],
		inc: (p.x < 60 ? 9 : -9) * (1 - .6 * solta),
		cab: (p.x < 60 ? 13 : -13) * (1 - solta)
	}, {
		...p.r,
		rosto: 0
	}));
	const c = praca(t + 12, 6.5, 6.4, 2.4, -15);
	const dx = tr * Math.sin(passo * 2.4);
	const dy = tr * Math.cos(passo * 3.1);
	c.g.push({
		i: longe(gente),
		ferve: 3
	}, {
		i: mesa,
		ferve: 0
	}, { i: po }, { i: bri }, {
		i: dado(x, y, S, m),
		ferve: 3,
		treme: .1
	});
	for (const g of c.g) g.dx = dx, g.dy = dy;
	c.luz = .06 * cer;
	return c;
};
const emPaz = (t) => {
	const c = praca(t + 17);
	const y = 57;
	const da = suave((t - .2) / .9);
	const cum = de(t, 1.3, 1.65) * (1 - de(t, 2.2, 2.6));
	const vai = Math.max(0, t - 2.6);
	const ax = 30 - vai * 11 - vai * vai * 1.4;
	const bx = 92 + vai * 9 + vai * vai * 1.2;
	const fa = vai * 6.2;
	const pA = vai > 0 ? {
		...andando(fa, -1),
		be: [-16 + 20 * Math.sin(fa), -8],
		bd: [118, 168 + 14 * Math.sin(t * 12) * (vai > .4 ? 1 : 0)],
		cab: 0
	} : {
		...EM_PE,
		bd: [mix(58, 24, de(t, 1.1, 1.4)), mix(84, -118 * cum + 10, de(t, 1.1, 1.4))],
		inc: 5 * da + 15 * cum,
		cab: 12 * cum
	};
	const pB = vai > 0 ? {
		...andando(fa, 1),
		be: [-62, -84],
		cab: 0
	} : {
		...EM_PE,
		be: [mix(-30, -62, da), mix(-50, -84, da)],
		bd: [18, cum * 118 + 6],
		inc: -5 * da - 15 * cum,
		cab: -12 * cum
	};
	const gx = mix(60, 63, da) + vai * 9 + vai * vai * 1.1;
	const cb = cabra(gx, 56, 11.5, 1, t, 0, vai > 0 ? 1 : .12);
	const i = [
		chao(50),
		sombra(gx, 56.4, 12),
		sombra(ax, y, 9),
		sombra(bx, y, 9),
		...cb.i
	];
	i.push({
		p: [[cb.pesc[0] - 3, cb.pesc[1] - 1.2], [cb.pesc[0] + 1.6, cb.pesc[1] + 2]],
		e: .8,
		apaga: true
	}, {
		p: [[cb.pesc[0] - 3, cb.pesc[1] - 1.2], [cb.pesc[0] + 1.6, cb.pesc[1] + 2]],
		e: .5
	});
	const hA = [];
	const hB = [];
	const fig = [...figura(ax, y, 40, pA, {
		...A,
		rosto: vai > .15 ? -1 : 1,
		vento: sopro(t, ax)
	}, hA), ...figura(bx, y, 40, pB, {
		...B,
		rosto: vai > .15 ? 1 : -1,
		vento: sopro(t, bx)
	}, hB)];
	const mB = hB[0];
	i.push(...corda(mB, [cb.pesc[0] + .6, cb.pesc[1]], 3.4));
	if (t < 1.15) i.push(...corda(hA[1], [cb.pesc[0] - 1, cb.pesc[1]], 4));
	const kx = 13 - vai * 10;
	const kid = figura(kx, 56, 24, vai > 0 ? {
		...andando(fa * 1.5, -1),
		bd: [150, 170 + 22 * Math.sin(t * 13)],
		cab: 12
	} : {
		...EM_PE,
		bd: [150, 170 + 22 * Math.sin(t * 13)],
		cab: 8
	}, {
		crianca: true,
		cabelo: "solto",
		saia: .1,
		listras: 1,
		rosto: 1,
		vento: sopro(t, kx)
	});
	c.g.push({
		i,
		ferve: 2
	}, {
		i: [...kid, ...fig],
		ferve: 2
	});
	return c;
};
// src/ui/conto/noiteviva.ts
const TAU = Math.PI * 2;
const vento = (t, f = 1) => f * (.28 + .22 * Math.sin(t * 3.1 - 3.6) + .1 * Math.sin(t * 7.3 - 9));
const vejam = (t) => {
	const c = cidade3d(t + 30, {
		p: [
			-1,
			12.5,
			-5
		],
		yaw: -9,
		pitch: .5,
		f: 62
	}).cena;
	const u = salta(t, .7, 1.15);
	const v = vento(t, 1.3);
	const s = Math.max(0, t - .5);
	const ex = 10 + s * 5 + s * s * 3.4;
	const ey = 2 + s * 1.1 + s * s * .4;
	c.g[0].i = [...ceu(t, {
		anda: .6,
		esc: 1.5,
		ate: 60
	}), ...nuvens(t + 34)];
	if (s > 0) c.g.splice(1, 0, { i: estrela(ex, ey, .2, .35 + s * .4, t, (.35 + s * .4) * 11, 8) });
	const om = [82.6, 47];
	const co = [mix(87, 90, u), mix(52, 37.5, u)];
	const mao = [mix(85, 85.5, u) - u * .4 * t, mix(57, 26.5, u)];
	const par = [
		{
			f: [
				[-4, 54],
				[124, 52],
				[124, 64],
				[-4, 64]
			],
			k: 0
		},
		{
			f: [
				[-4, 54],
				[124, 52],
				[124, 64],
				[-4, 64]
			],
			k: .2,
			t: 5
		},
		{
			p: [[-4, 54], [124, 52]],
			e: .9
		}
	];
	for (let k = 0; k < 26; k++) par.push({
		p: [
			[-4 + k * 5.2, 57.4],
			[-1.4 + k * 5.2, 55.4],
			[1.2 + k * 5.2, 57.4]
		],
		t: 1
	});
	c.g.push({
		i: par,
		ferve: 0
	}, {
		i: costas(76, 37 - .6 * u, 5.2, {
			cab: mix(4, -12, u),
			cabelo: "coque",
			bordado: 1,
			vento: v,
			t,
			crianca: true,
			pano: [tubo([
				[
					om[0] - 2.4,
					om[1] + 1.6,
					3
				],
				[
					mix(om[0], co[0], .5),
					mix(om[1], co[1], .5),
					2.5
				],
				[...co, 2.2],
				[
					mix(co[0], mao[0], .2),
					mix(co[1], mao[1], .2),
					2.25
				]
			])],
			pele: [tubo([
				[...co, 1.5],
				[
					mix(co[0], mao[0], .35),
					mix(co[1], mao[1], .35),
					1.55
				],
				[...mao, 1]
			])]
		}),
		ferve: 2
	}, {
		i: maoViva(mao[0] - 1.2 * u, mao[1] - 2.2 * u + (1 - u) * 2.2, 3.1, {
			m: junta$1(gz(mix(180, 40, u)), junta$1(gx(12), gy(180))),
			dedos: [[
				6,
				6,
				4,
				0
			], ...PUNHO.slice(1).map((d) => [
				d[0],
				d[1],
				d[2],
				d[3]
			])],
			pol: [
				[
					.5,
					-.3,
					.36
				],
				[
					.3,
					-.05,
					.6
				],
				[
					.1,
					0,
					.66
				]
			],
			manga: 0
		}),
		ferve: 3,
		treme: .1
	}, {
		i: costas(42, 28 + .25 * Math.sin(t * 2), 8, {
			cab: mix(2, -9, de(t, 1, 1.6)),
			cabelo: "tranca",
			bordado: 2,
			vento: v,
			t,
			pano: [tubo([
				[
					50,
					43,
					5
				],
				[
					55.5,
					46.6,
					4.2
				],
				[
					60.5,
					48.6,
					3.6
				],
				[
					62.6,
					48.7,
					3.4
				]
			])],
			pele: [tubo([
				[
					60.5,
					48.6,
					2.3
				],
				[
					64.5,
					48.4,
					2
				],
				[
					67.8,
					47.2,
					1.5
				]
			])]
		}),
		ferve: 2
	}, {
		i: maoViva(70.6, 46.6, 4.1, {
			m: junta$1(gz(-82), junta$1(gx(26), gy(180))),
			dedos: ABERTA.map(([p, q, r, a], n) => [
				p + 22,
				q + 16,
				r + 8,
				a * .4 + n * 0
			]),
			pol: [
				[
					.55,
					-.4,
					.16
				],
				[
					.72,
					-.12,
					.26
				],
				[
					.74,
					.12,
					.36
				]
			],
			manga: 0
		}),
		ferve: 3,
		treme: .1
	});
	c.b = [{
		w: ["ver"],
		x: 97,
		y: 15,
		tx: 82,
		ty: 31,
		s: 1.35,
		k: salta(t, 1.35, 1.65)
	}];
	return c;
};
const cometa = (t) => ({
	...plano3(t),
	luz: .05 + .03 * Math.sin(t * 13)
});
const passa = (t) => {
	const q = plano4(t);
	const c = cidade3d(t + 33, {
		p: [
			-7,
			13,
			-7
		],
		yaw: -47,
		pitch: -1,
		f: 60
	}, -99, { so: true }).cena;
	const [céu, est, so, gente] = q.g;
	const E = [
		1.2,
		60,
		2
	];
	const chao = [
		{
			f: [
				[-6, 50],
				[126, 50],
				[126, 64],
				[-6, 64]
			],
			k: 0
		},
		{
			f: [
				[-6, 50],
				[126, 50],
				[126, 64],
				[-6, 64]
			],
			k: .1,
			t: 4
		},
		{
			p: [[-6, 50], [126, 50]],
			t: 5
		}
	];
	for (let k = 0; k < 9; k++) chao.push({
		p: [[60 + (k - 4) * 15, 50], [60 + (k - 4) * 26, 64]],
		fino: true,
		t: 4
	});
	return {
		g: [
			{ i: [
				...céu.i,
				...nuvens(t + 41),
				...est.i
			] },
			...c.g.slice(1),
			{
				i: chao,
				ferve: 0
			},
			{
				...so,
				esc: E
			},
			{
				...gente,
				esc: E
			}
		],
		luz: (q.luz ?? 0) * 1.1
	};
};
const DO_ALTO = {
	p: [
		-3,
		15,
		-12
	],
	yaw: 3,
	pitch: -4.5,
	f: 66
};
const VAI = .95;
const vaiBater = (t) => {
	const { cena, canto } = cidade3d(20 + t, DO_ALTO);
	const u = cl(t / VAI);
	const k = .26 + .57 * (.6 * u + .4 * u * u);
	const [x0, y0] = [-10, -17];
	const x = mix(x0, canto.x, k);
	const y = mix(y0, canto.y, k);
	cena.g[0].i = [...ceu(20 + t, { ate: 40 }), ...nuvens(t + 43)];
	cena.g.push({ i: estrela(x, y, Math.atan2(canto.y - y0, canto.x - x0), mix(2.3, 1.7, k), t, 44, 18) });
	cena.luz = .05 + .08 * u;
	return cena;
};
const TOCA = .3;
const golpe = (t, passo) => {
	const b = t - TOCA;
	const canto = pontoCasa(0, 0, 40);
	const tr = b >= 0 ? 1.7 * Math.exp(-b * 4.2) : 0;
	const c = {
		p: [
			canto[0] - 9 - .5 * t,
			canto[1] + 9 + .6 * t,
			canto[2] - 32 - 1 * t
		],
		yaw: 15,
		pitch: -21,
		f: 60
	};
	const R = new Risco(c);
	const L = lente(c);
	const p0 = L.ponto(canto);
	const casa = casaDado3d(R, b > 0 ? {
		dano: cl(.34 + .66 * suave(b / 2.2)),
		frio: .45 * suave((b - 1.3) / 2.6)
	} : {}, true);
	const g = [];
	const q = rnd(6161);
	const baixo = [];
	const blocos = Array.from({ length: 170 }, () => [
		canto[0] - 95 + q() * 230,
		canto[2] - 26 + q() * 190,
		4 + q() * 5,
		3 + q() * 4,
		q()
	]).sort((m, n) => n[1] - m[1]);
	for (const [x, z, w, h, l] of blocos) {
		const ps = [
			L.ponto([
				x,
				0,
				z
			]),
			L.ponto([
				x,
				h,
				z
			]),
			L.ponto([
				x + w,
				h,
				z
			]),
			L.ponto([
				x + w,
				0,
				z
			]),
			L.ponto([
				x + w,
				h,
				z + 5
			]),
			L.ponto([
				x,
				h,
				z + 5
			])
		];
		if (ps.some((p) => !p || p.z < 14)) continue;
		const [a, d, e, f, m, n] = ps.map((p) => [p.x, p.y]);
		if (d[1] > 66) continue;
		const far = z > canto[2] + 60;
		baixo.push({
			f: [
				a,
				d,
				n,
				m,
				e,
				f
			],
			k: 0
		}, {
			f: [
				d,
				n,
				m,
				e
			],
			k: .22,
			t: 4
		}, {
			p: [
				a,
				d,
				n,
				m,
				e,
				f
			],
			fino: true,
			t: far ? 4 : 5
		}, {
			p: [d, e],
			fino: true,
			t: far ? 4 : 5
		});
		if (l < .6) baixo.push({
			f: [
				[mix(a[0], f[0], l * .9 + .15), mix(a[1], d[1], .4)],
				[mix(a[0], f[0], l * .9 + .15), mix(a[1], d[1], .75)],
				[mix(a[0], f[0], l * .9 + .3), mix(a[1], d[1], .75)],
				[mix(a[0], f[0], l * .9 + .3), mix(a[1], d[1], .4)]
			],
			k: 1,
			t: 6
		});
	}
	g.push({
		i: [
			...ceu(t + 4, {
				ate: 60,
				esc: 1.3
			}),
			...nuvens(t + 44, b > 0 ? { furo: {
				x: p0.x,
				y: p0.y,
				r: 60 * (1 - Math.exp(-b * 1.6)),
				k: 1
			} } : {}),
			...baixo
		],
		ferve: 0
	});
	g.push({
		i: casa,
		ferve: 4,
		treme: .06
	});
	const i = [];
	const fr = [];
	if (b < 0) {
		const k = mix(.4, 1, cl(t / TOCA) ** 1.25);
		i.push(...estrela(mix(p0.x - 70, p0.x, k), mix(p0.y - 40, p0.y, k), Math.atan2(40, 70), 5.2, t, 74, 24));
	} else {
		const F = Math.exp(-b * 1.5);
		for (let k = 0; k < 40; k++) {
			const a = k / 40 * TAU + (q() - .5) * .16;
			const l1 = mix(5, 34 + 60 * q(), 1 - Math.exp(-b * 6));
			const l0 = l1 * mix(.1, .95, 1 - Math.exp(-b * 1.9));
			if (l1 - l0 > 1.2 && F > .12) i.push({
				p: [[p0.x + Math.cos(a) * l0, p0.y + Math.sin(a) * l0], [p0.x + Math.cos(a) * l1, p0.y + Math.sin(a) * l1]],
				e: 1.5 * F * (.4 + q()),
				reto: true
			});
		}
		for (const [at, v] of [[0, 90], [.16, 64]]) {
			const bb = b - at;
			if (bb < 0 || bb > 1.1) continue;
			const r = v * (1 - Math.exp(-bb * 2.2));
			const p = roda(p0.x, p0.y, r, 60, r * .7);
			for (let n = 0; n + 1 < p.length; n++) if ((n * 7 + passo) % 5) i.push({
				p: [p[n], p[n + 1]],
				e: 1.1 * (1 - bb / 1.1),
				reto: true,
				t: bb > .5 ? 5 : 1
			});
		}
		for (let k = 0; k < 11; k++) {
			const a = -Math.PI * (.02 + .96 * q());
			const d = (8 + 34 * q()) * (1 - Math.exp(-b * 1.3));
			const r = (3 + 5.5 * q()) * (.45 + .75 * (1 - Math.exp(-b * 1.7)));
			const kk = cl(b * 7) * Math.exp(-b * .75);
			if (kk > .06) i.push(...rolo(p0.x + Math.cos(a) * d, p0.y + Math.sin(a) * d * .62 + 1.6 * b, r, k + 3, b, kk * .95));
		}
		const bl = 1 - Math.exp(-b * 1.25);
		for (let k = 0; k < 34; k++) {
			const a = -Math.PI * (.02 + 1.12 * q()) - .05;
			const v = (18 + 62 * q()) * (k < 3 ? .55 : 1);
			const r = k < 3 ? 5.4 - k : k < 14 ? 1.7 + 1.6 * q() : .6 + .8 * q();
			const x = p0.x + Math.cos(a) * v * bl;
			const y = p0.y + Math.sin(a) * v * .72 * bl + 7.5 * b * b;
			(r > 1.6 ? fr : i).push(...caco(x, y, r, b * (1 + 2.4 * q()) + k, k + 40));
			if (r > 1.6) for (let m = 1; m < 5; m++) i.push({
				dot: [
					x - Math.cos(a) * m * 2.2,
					y - Math.sin(a) * m * 1.8,
					.5 - m * .07
				],
				t: 5
			});
		}
		for (let k = 0; k < 90; k++) {
			const a = q() * TAU;
			const v = (14 + 70 * q()) * bl;
			i.push({
				dot: [
					p0.x + Math.cos(a) * v,
					p0.y + Math.sin(a) * v * .75 + 5 * b * b * q(),
					.2 + .4 * q()
				],
				t: b > 1.4 ? 5 : k % 9 ? 1 : 7
			});
		}
		if (b < .25) i.push({
			f: roda(p0.x, p0.y, 30 - b * 70, 26),
			k: 1,
			t: 9
		});
	}
	g.push({ i }, {
		i: fr,
		ferve: 2
	});
	const dx = tr * Math.sin(passo * 2.4);
	const dy = tr * Math.cos(passo * 3.1);
	for (const x of g) x.dx = dx, x.dy = dy;
	return {
		g,
		luz: b < 0 ? .14 * cl(t / TOCA) : b < .17 ? 1 : .8 * Math.exp(-(b - .17) * 2.3)
	};
};
const CHEGA = 1.75;
const onda = (t, passo) => {
	const tr = .5 * Math.exp(-(((t - CHEGA) / .35) ** 2)) + .35 * Math.exp(-t * 3);
	const c = {
		...DO_ALTO,
		yaw: 3 + tr * .5 * Math.sin(passo * 2.4),
		pitch: -4.5 + tr * .4 * Math.cos(passo * 3.1)
	};
	const b = t - .95;
	const { cena, canto, L } = cidade3d(20.95 + Math.min(t, .95), c, b, {
		dano: 1,
		frio: .45 + .05 * t
	});
	cena.g[0].i = [...ceu(20.95 + t, { ate: 40 }), ...nuvens(t + 46, { furo: {
		x: canto.x,
		y: canto.y,
		r: 34 + 26 * (1 - Math.exp(-t * 1.4)),
		k: 1
	} })];
	const q = rnd(313);
	const cl0 = [];
	for (let k = 0; k < 15; k++) {
		const u = k / 14;
		const al = 5 + 11 * (1 - Math.exp(-t * .8));
		cl0.push([
			canto.x - .5 + Math.sin(k * 2.4 + t * .5) * (.6 + 2.6 * u) - u * u * 5 * (.4 + t * .35),
			canto.y - .6 - u * al,
			1 + 2.5 * u + .3 * Math.sin(k * 3 + t)
		]);
	}
	cena.g.splice(2, 0, {
		i: massa(cl0, .9 * Math.exp(-t * .16), t * .6, {
			tons: [5, 0],
			e: .35
		}),
		ferve: 4
	});
	const i = [];
	const frente = mix(112, -10, suave(t / 1.95) ** 1.1);
	const forca = 1 - de(t, 1.6, 2.1);
	if (forca > .03) for (let f = 2; f >= 0; f--) {
		const z = frente + f * 5;
		if (z < c.p[2] + 4) continue;
		const alt = (3 + 14 * suave((55 - z) / 60)) * (.62 + .28 * f);
		const passoX = 2.6 + .035 * Math.max(0, z);
		const lar = 18 + z * 1.05;
		const bs = [];
		for (let m = -Math.ceil(lar / passoX); m <= Math.ceil(lar / passoX); m++) {
			const h = alt * (.7 + .36 * Math.sin(m * 1.7 + f * 2) + .16 * Math.sin(m * 4.3 + t * 5));
			const p = L.ponto([
				m * passoX,
				h,
				z + 1.5 * Math.sin(m * 2.9 + f)
			]);
			if (p && p.x > -22 && p.x < 142) bs.push([
				p.x,
				p.y,
				Math.min(24, passoX * p.k * (.78 + .3 * Math.abs(Math.sin(m * 5.1 + f))))
			]);
		}
		const ch = L.ponto([
			0,
			0,
			z
		]);
		i.push(...massa(bs, .96 * forca, t * 2.2 + f, {
			tons: f === 0 ? [5, 2] : [5, 1],
			chao: ch ? ch.y + 1.5 : 70,
			e: .5
		}));
	}
	const hz = L.ponto([
		0,
		6,
		Math.max(6, frente + 14)
	]);
	if (hz && t < CHEGA) cena.g.push({
		i: [{
			f: [
				[-6, 22],
				[126, 22],
				[126, hz.y],
				[-6, hz.y]
			],
			k: .3 * de(t, .1, .8),
			t: 5,
			v: true
		}],
		ferve: 0
	});
	cena.g.push({
		i,
		ferve: 3
	});
	const v = [];
	for (let k = 0; k < 26; k++) {
		const u = (t - (1 + q() * .9)) / .85;
		const a = k / 26 * TAU + q();
		const g = q();
		if (u <= 0 || u >= 1) continue;
		const d = 6 + 88 * u * u;
		const x = 60 + Math.cos(a) * d;
		const y = 27 + Math.sin(a) * d * .62;
		const r = (.35 + 2.3 * u) * (.6 + .7 * g);
		v.push({
			p: [[60 + Math.cos(a) * d * .86, 27 + Math.sin(a) * d * .62 * .86], [60 + Math.cos(a) * d * .97, 27 + Math.sin(a) * d * .62 * .97]],
			fino: true,
			reto: true,
			t: 5
		});
		if (k % 3 === 0) {
			const w = Math.sin(t * 17 + k);
			v.push({
				f: [
					[x - r * 1.4, y - r * .6 * w],
					[x, y - r * .8],
					[x + r * 1.5, y + r * .5 * w],
					[x + r * 1.1, y + r],
					[x - r * .2, y + r * .5],
					[x - r * 1.2, y + r * .9]
				],
				k: .75,
				t: 1
			}, {
				p: [
					[x - r * 1.4, y - r * .6 * w],
					[x, y - r * .8],
					[x + r * 1.5, y + r * .5 * w]
				],
				c: true
			});
		} else {
			const g2 = t * 9 + k;
			const f = [
				[-1, -.55],
				[1, -.55],
				[1, .55],
				[-1, .55]
			].map(([m, n]) => [x + (m * Math.cos(g2) - n * Math.sin(g2)) * r * .8, y + (m * Math.sin(g2) + n * Math.cos(g2)) * r * .8]);
			v.push({
				f,
				k: .85,
				t: k % 3 === 1 ? 1 : 5
			}, {
				p: [...f, f[0]],
				fino: true
			});
		}
	}
	const den = Math.exp(-(((t - CHEGA - .1) / (t < 1.85 ? .22 : .62)) ** 2));
	if (den > .03) {
		v.push({
			f: [
				[-6, -12],
				[126, -12],
				[126, 62],
				[-6, 62]
			],
			k: .62 * den,
			t: 5,
			v: true
		}, {
			f: [
				[-6, -12],
				[126, -12],
				[126, 62],
				[-6, 62]
			],
			k: .4 * den,
			t: 1,
			v: true
		});
		for (let k = 0; k < 46 * den; k++) {
			const a = q() * TAU;
			const d0 = 12 + 70 * ((q() + t * 1.9) % 1);
			v.push({
				p: [[60 + Math.cos(a) * d0, 27 + Math.sin(a) * d0 * .62], [60 + Math.cos(a) * d0 * 1.2, 27 + Math.sin(a) * d0 * .75]],
				fino: true,
				reto: true,
				t: 2
			});
		}
	}
	if (t > CHEGA) for (let k = 0; k < 70; k++) v.push({
		dot: [
			q() * 124 - 2 + 2 * Math.sin(t + k),
			(q() * 72 + (t - CHEGA) * 5 * q()) % 72 - 10,
			.16 + .22 * q()
		],
		t: k % 3 ? 5 : 1
	});
	cena.g.push({ i: v });
	cena.luz = .32 * Math.exp(-t * 2.6);
	return cena;
};
const silencio = (t) => {
	const v = .1 + .08 * Math.sin(t * 1.5);
	const c = cidade3d(40, {
		p: [
			1,
			11,
			45 + .5 * t
		],
		yaw: 7.5,
		pitch: 7.5,
		f: 80
	}, 9, {
		dano: 1,
		frio: cl(.62 + t / 7),
		so: true
	}).cena;
	c.g[0].i = [...ceu(t, {
		ate: 60,
		anda: .3,
		esc: 1.3
	}), ...nuvens(t + 52, { furo: {
		x: 52,
		y: 8,
		r: 58 - 3 * t,
		k: 1
	} })];
	const r = rnd(58);
	const po = Array.from({ length: 80 }, () => {
		return {
			dot: [
				r() * 124 - 2 + 1.5 * Math.sin(t * .9 + r() * 9),
				(r() * 72 + t * (1.6 + r() * 2.6)) % 72 - 10,
				.16 + r() * .24
			],
			t: r() < .5 ? 5 : 1
		};
	});
	const vira = de(t, 1.9, 2.6);
	const vira2 = de(t, 2.5, 3.2);
	const ab = de(t, 1.7, 2.8);
	const kx = 81 + 3.5 * de(t, 1.5, 2.6);
	const ky = 45 - 2.4 * de(t, .9, 1.9);
	const mo = [mix(90, kx - 1.6, ab), mix(66, ky + 11.6, ab)];
	const cv = [mix(88, 90.5, ab), mix(58, 53.5, ab)];
	c.g.push({
		i: po,
		ferve: 0
	}, {
		i: costas(17, 33 - 1.6 * de(t, .2, 1.4), 8, {
			cab: mix(8, -4, de(t, .2, 1.2)) + 14 * vira,
			cabelo: "coque",
			bordado: 2,
			vento: v,
			t
		}),
		ferve: 3
	}, {
		i: costas(kx, ky, 5.2, {
			cab: mix(16, 0, de(t, .9, 1.8)) + 12 * ab,
			cabelo: "curto",
			bordado: 1,
			vento: v,
			t,
			crianca: true
		}),
		ferve: 3
	}, {
		i: costas(105, 31 - 1.8 * de(t, .4, 1.6), 8.6, {
			cab: mix(-10, 0, de(t, .4, 1.4)) - 13 * vira2,
			cabelo: "tranca",
			bordado: 2,
			vento: v,
			t,
			pano: ab > 0 ? [tubo([
				[
					95.5,
					49,
					5.2
				],
				[
					mix(95, 91.5, ab),
					52.5,
					4.4
				],
				[...cv, 3.8],
				[
					mix(cv[0], mo[0], .25),
					mix(cv[1], mo[1], .25),
					3.5
				]
			])] : void 0,
			pele: ab > 0 ? [tubo([
				[
					mix(cv[0], mo[0], .2),
					mix(cv[1], mo[1], .2),
					2.3
				],
				[
					mix(cv[0], mo[0], .6),
					mix(cv[1], mo[1], .6),
					2
				],
				[...mo, 1.6]
			])] : void 0
		}),
		ferve: 3
	}, {
		i: ab > 0 ? maoViva(mo[0] - 2.6, mo[1] - .6, 4.2, {
			m: junta$1(gz(-98), junta$1(gx(26), gy(180))),
			dedos: ABERTA.map(([p, q, r, z]) => [
				p + 22,
				q + 16,
				r + 8,
				z * .4
			]),
			pol: [
				[
					.55,
					-.4,
					.16
				],
				[
					.72,
					-.12,
					.26
				],
				[
					.74,
					.12,
					.36
				]
			],
			manga: 0
		}) : [],
		ferve: 3,
		treme: .1
	});
	c.luz = .06 * (1 - suave(t / 2));
	return c;
};
// src/ui/conto/prologovivo.ts
const LISTA = [
	{
		d: 8.4,
		f: doAlto,
		ato: 0,
		sons: [[4.6, "sino"], [7, "sino"]]
	},
	{
		d: 5.2,
		f: naPraca,
		ato: 0,
		sons: [
			[.3, "sino"],
			[1.2, "passos"],
			[2.7, "sino"]
		]
	},
	{
		d: 4.4,
		f: aMesa,
		ato: 0,
		sons: [[.7, "tigela"], [2.2, "tigela"]]
	},
	{
		d: 4.3,
		f: briga,
		ato: 1,
		sons: [
			[.2, "arrasta"],
			[.5, "balao"],
			[1.3, "balao"],
			[1.9, "arrasta"]
		]
	},
	{
		d: 2.35,
		f: sacode,
		ato: 1,
		sons: [[.4, "sacode"], [1.98, "joga"]]
	},
	{
		d: 2.6,
		f: noAr,
		ato: 1,
		sons: [[.05, "gira"]]
	},
	{
		d: 3.9,
		f: naLaje,
		ato: 1,
		sons: [
			[.42, "bate1"],
			[1.12, "bate2"],
			[1.56, "bate3"],
			[1.82, "bate4"],
			[2.55, "um"]
		]
	},
	{
		d: 4.4,
		f: emPaz,
		ato: 1,
		sons: [[3, "passos"]]
	},
	{
		d: 3.5,
		f: vejam,
		ato: 2,
		sons: [[.6, "brilho"], [1.35, "balao"]]
	},
	{
		d: 1.8,
		f: cometa,
		ato: 2,
		sons: [[0, "cometa"]]
	},
	{
		d: 1.85,
		f: passa,
		ato: 2,
		sons: [[1.38, "jarro"]]
	},
	{
		d: .95,
		f: vaiBater,
		ato: 2,
		sons: [[0, "cai"]]
	},
	{
		d: 4.2,
		f: golpe,
		ato: 2,
		sons: [
			[.28, "golpe"],
			[1.1, "racha"],
			[2, "racha2"],
			[1.8, "frio"]
		]
	},
	{
		d: 3.3,
		f: onda,
		ato: 2,
		sons: [
			[.05, "onda"],
			[1.5, "ondaPassa"],
			[1.75, "sinoSolto"]
		]
	},
	{
		d: 4.4,
		f: silencio,
		ato: 2,
		sons: [[.5, "frio"]]
	},
	{
		d: 3.1,
		f: boca1,
		ato: 3,
		sons: [[.8, "balao"]]
	},
	{
		d: 3.2,
		f: boca2,
		ato: 3,
		sons: [[.6, "balao"], [1.15, "balao"]]
	},
	{
		d: 5,
		f: boca3,
		ato: 3,
		sons: [
			[.3, "cochicho"],
			[2.5, "balaoG"],
			[2.95, "balao"],
			[3.3, "balao"]
		]
	},
	{
		d: 3.8,
		f: pega,
		ato: 4,
		sons: [[1.9, "pegaDado"]]
	},
	{
		d: 4.8,
		f: para,
		ato: 4,
		sons: [
			[.6, "sacode1"],
			[1.3, "coracao"],
			[2.15, "coracao"],
			[3, "coracao"]
		]
	},
	{
		d: 3.6,
		f: devolve,
		ato: 4,
		sons: [[1.28, "poe"]]
	},
	{
		d: 3.7,
		f: olhaACasa,
		ato: 4,
		sons: [[.6, "vento"]]
	},
	{
		d: 5.2,
		f: semLei,
		ato: 5,
		sons: [
			[.2, "arrasta"],
			[.25, "balao"],
			[.5, "balao"],
			[1.5, "arrasta"],
			[2.55, "corda"],
			[2.95, "tombo"],
			[2.75, "foge"],
			[4.3, "passos"]
		]
	},
	{
		d: 4,
		f: chove,
		ato: 5,
		sons: [
			[0, "trovao"],
			[.3, "chuva"],
			[.7, "corre"]
		]
	},
	{
		d: 10.1,
		f: rosto,
		ato: 5,
		sons: [
			[0, "chuvaPerto"],
			[1.15, "pingo"],
			[2.05, "pingo"],
			[2.75, "pingo"],
			[3.4, "pingo"],
			[3.9, "pingo"],
			[4.4, "pingo"],
			[4.9, "pingo"],
			[5.5, "pingo"],
			[6, "pingo"],
			[6, "balao"],
			[6.75, "lava"]
		]
	},
	{
		d: 10.6,
		f: esvazia,
		ato: 6,
		sons: [
			[0, "chuvaFim"],
			[.9, "balao"],
			[1.5, "some"],
			[2.4, "balao"],
			[3, "some"],
			[3.4, "balao"],
			[4, "some"],
			[4.1, "balao"],
			[4.6, "balao"],
			[4.7, "some"],
			[5, "balao"],
			[5.35, "balao"],
			[5.6, "some"],
			[5.65, "balao"],
			[5.9, "balao"],
			[6.15, "balao"],
			[6.25, "some"],
			[6.4, "balao"],
			[6.65, "balao"],
			[7, "some"],
			[7, "desaba"],
			[6.6, "badalo"],
			[8, "desaba"],
			[8.4, "vento"]
		]
	},
	{
		d: 6.6,
		f: mesaVazia,
		ato: 6,
		sons: [
			[.7, "balao"],
			[1.4, "some"],
			[2.9, "balao"],
			[3.5, "some"],
			[3.75, "balao"],
			[4.35, "some"],
			[5.3, "apagaVela"]
		]
	},
	{
		d: 4.3,
		f: ninguem$1,
		ato: 6,
		sons: [
			[.05, "vento"],
			[.12, "balao"],
			[3.05, "vaiEmbora"]
		]
	},
	{
		d: 5.05,
		f: cerco,
		ato: 7,
		sons: [
			[.7, "balao"],
			[1.25, "balao"],
			[1.7, "balao"],
			[2.05, "balao"],
			[2.35, "balao"],
			[2.55, "balao"],
			[2.72, "balao"],
			[2.88, "balaoG"],
			[3.6, "racha"],
			[4.05, "abre"]
		]
	},
	{
		d: 5.6,
		f: poco,
		ato: 7,
		sons: [[0, "queda"]]
	}
];
let soma$1 = 0;
const PLANOS = LISTA.map((p) => {
	const ini = soma$1;
	soma$1 += p.d;
	return {
		...p,
		f: (t, passo) => (HORA.t = ini + t, p.f(t, passo))
	};
});
PLANOS.reduce((a, p) => a + p.d, 0);
const DT = 1 / 96;
const POR_QUADRO = 4;
const simula = (o) => {
	const F = [];
	const antes = o.antes ?? 1;
	const off = o.pecas.map((_, k) => o.pecas.slice(0, k).reduce((a, q) => a + q.n * 11, 0));
	const N = o.pecas.reduce((a, q) => a + q.n * 11, 0);
	const passos = Math.ceil((o.T + antes) / DT);
	const x = new Float32Array(N * 2);
	const v = new Float32Array(N * 2);
	let s = 0;
	let A0 = [];
	let A1 = [];
	let pf = [];
	let bx = /* @__PURE__ */ new Float32Array(0);
	const passo = () => {
		if (s === 0) {
			A1 = o.ancora(-antes);
			o.pecas.forEach((q, p) => {
				for (let i = 0; i < q.n; i++) for (let j = 0; j < 11; j++) {
					const k = (off[p] + i * 11 + j) * 2;
					const c = o.inicio ? o.inicio(p, i, j, A1[p][i]) : [A1[p][i][0], A1[p][i][1] + q.L[i] * j / 10];
					x[k] = v[k] = c[0];
					x[k + 1] = v[k + 1] = c[1];
				}
			});
		}
		const t = -antes + s * DT;
		if (s % POR_QUADRO === 0) {
			A0 = A1;
			A1 = o.ancora(t + POR_QUADRO * DT);
			pf = o.fora?.(t) ?? [];
			bx = new Float32Array(pf.length * 11);
		}
		const w = s % POR_QUADRO / POR_QUADRO;
		const A = A0.map((q, p) => q.map((c, i) => [mix(c[0], A1[p][i][0], w), mix(c[1], A1[p][i][1], w)]));
		const Y = o.chao(t);
		const tv = o.trava?.(t) ?? .982;
		const fm = o.forma?.(t) ?? 0;
		for (let k = 0; k < N * 2; k += 2) {
			const [a, b] = [x[k], x[k + 1]];
			x[k] += (a - v[k]) * tv + (o.sopra?.(t, a, b) ?? 0) * DT * DT;
			x[k + 1] += (b - v[k + 1]) * tv + 380 * DT * DT;
			v[k] = a;
			v[k + 1] = b;
		}
		if (fm > 0) o.pecas.forEach((q, p) => {
			const mx = A[p].reduce((a, b) => a + b[0], 0) / q.n;
			for (let i = 0; i < q.n; i++) for (let j = 1; j < 11; j++) {
				const k = (off[p] + i * 11 + j) * 2;
				const u = j / 10;
				x[k] += (mx + (A[p][i][0] - mx) * mix(1, q.roda ?? 1, u) - x[k]) * fm;
				x[k + 1] += (Math.min(Y, A[p][i][1] + q.L[i] * u) - x[k + 1]) * fm;
			}
		});
		pf.forEach((f, n) => {
			for (let j = 1; j < 11; j++) bx[n * 11 + j] = f.x(x[(off[f.p] + f.i * 11 + j) * 2 + 1]);
		});
		for (let it = 0; it < 9; it++) o.pecas.forEach((q, p) => {
			for (let i = 0; i < q.n; i++) {
				const k0 = (off[p] + i * 11) * 2;
				x[k0] = A[p][i][0];
				x[k0 + 1] = A[p][i][1];
				const l = q.L[i] / 10;
				for (let j = 1; j < 11; j++) {
					const k = k0 + j * 2;
					const dx = x[k] - x[k - 2];
					const dy = x[k + 1] - x[k - 1];
					const d = Math.hypot(dx, dy) || 1e-6;
					if (d > l || d < l * .55) {
						const c = (d - (d > l ? l : l * .55)) / d * (j === 1 ? 1 : .5);
						if (j > 1) {
							x[k - 2] += dx * c;
							x[k - 1] += dy * c;
						}
						x[k] -= dx * c;
						x[k + 1] -= dy * c;
					}
					if (i + 1 < q.n) {
						const m = k + 22;
						const u = j / 10;
						const dA = A[p][i + 1][0] - A[p][i][0];
						const r = q.roda ? dA * mix(1, q.roda, u) : mix(Math.abs(dA), q.barra, Math.pow(u, .7));
						const f = (x[m] - x[k] - r) * .09;
						x[k] += f;
						x[m] -= f;
						const g = (x[m + 1] - x[k + 1]) * .04;
						x[k + 1] += g;
						x[m + 1] -= g;
					}
					if (x[k + 1] > Y) {
						x[k + 1] = Y;
						x[k] = mix(x[k], v[k], .35);
					}
				}
			}
			for (let n = 0; n < pf.length; n++) if (pf[n].p === p) for (let j = 1; j < 11; j++) {
				const k = (off[p] + pf[n].i * 11 + j) * 2;
				const b = bx[n * 11 + j];
				if ((x[k] - b) * pf[n].lado < 0) x[k] = b;
			}
		});
		if (s % POR_QUADRO === 0) F.push(x.slice());
		s++;
	};
	const f = (t) => {
		const q = cl((t + antes) / (DT * POR_QUADRO), 0, Math.floor(passos / POR_QUADRO) - .001);
		while (F.length < Math.floor(q) + 2) passo();
		const a = F[Math.floor(q)];
		const b = F[Math.floor(q) + 1];
		const u = q % 1;
		return o.pecas.map((c, p) => Array.from({ length: c.n }, (_, i) => Array.from({ length: 11 }, (_, j) => {
			const k = (off[p] + i * 11 + j) * 2;
			return [mix(a[k], b[k], u), mix(a[k + 1], b[k + 1], u)];
		})));
	};
	return Object.assign(f, { adianta: (ms) => {
		const t0 = performance.now();
		while (s <= passos && performance.now() - t0 < ms) passo();
		return s > passos;
	} });
};
const CARVAO = {
	k: .13,
	t: 4
};
const em$1 = (T, i, j) => {
	const a = cl(Math.floor(i), 0, T.length - 1);
	const b = Math.min(T.length - 1, a + 1);
	const c = cl(Math.floor(j), 0, 10);
	const d = Math.min(10, c + 1);
	const [u, v] = [cl(i - a), cl(j - c)];
	return [mix(mix(T[a][c][0], T[b][c][0], u), mix(T[a][d][0], T[b][d][0], u), v), mix(mix(T[a][c][1], T[b][c][1], u), mix(T[a][d][1], T[b][d][1], u), v)];
};
const beira = (T) => {
	const n = T.length;
	const o = T.map((s) => s[0]);
	for (let j = 1; j < 11; j++) o.push(T[n - 1][j]);
	for (let i = n - 2; i >= 0; i--) {
		const a = T[i + 1][10];
		const b = T[i][10];
		const f = Math.min(.9, Math.hypot(a[0] - b[0], a[1] - b[1]) * .22);
		o.push([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + (i % 2 ? f : -f)], b);
	}
	for (let j = 9; j > 0; j--) o.push(T[0][j]);
	return o;
};
const parteDoPano = (T, o = {}) => {
	const n = T.length;
	const E = o.e ?? .34;
	const d = [];
	const faixa = (i, a, b, k, t) => {
		const p = [];
		for (let j = a; j <= b; j++) p.push(em$1(T, i + .12, j));
		for (let j = b; j >= a; j--) p.push(em$1(T, i + .9, j));
		d.push({
			f: p,
			k,
			t
		});
	};
	if (!o.longe) {
		for (let i = 0; i < n - 1; i++) if (i % 2 === 0) faixa(i, 1, 9.98, .42, 4);
	}
	for (let i = 1; i < n - 1; i++) {
		const a = i % 2 ? 1.2 : 3.4;
		d.push({
			p: Array.from({ length: 9 }, (_, k) => em$1(T, i, mix(a, 9.5, k / 8))),
			c: true,
			fino: true,
			t: i % 2 ? 5 : 4
		});
	}
	if (!o.longe) {
		const y = 9.25;
		d.push({
			p: Array.from({ length: n * 3 - 2 }, (_, k) => em$1(T, k / 3, y)),
			c: true,
			fino: true,
			t: 0
		});
		for (let k = 0; k < (n - 1) * 2; k++) d.push({
			p: [em$1(T, k / 2 + .12, 9.67), em$1(T, k / 2 + .36, 9.67)],
			fino: true,
			t: 1
		});
		if (o.remendo) {
			const [i, j] = o.remendo;
			const q = [
				em$1(T, i, j),
				em$1(T, i + 1.35, j - .1),
				em$1(T, i + 1.45, j + 1.5),
				em$1(T, i + .05, j + 1.6)
			];
			d.push({
				f: q,
				k: .5,
				t: 5
			}, {
				p: [...q, q[0]],
				apaga: true,
				fino: true
			});
			for (let k = 0; k < 4; k++) for (const u of [
				.2,
				.5,
				.8
			]) {
				const a = q[k];
				const b = q[(k + 1) % 4];
				const c = [mix(a[0], b[0], u), mix(a[1], b[1], u)];
				const m = [(q[0][0] + q[2][0]) / 2, (q[0][1] + q[2][1]) / 2];
				d.push({
					p: [[mix(c[0], m[0], .22), mix(c[1], m[1], .22)], [mix(c[0], m[0], -.2), mix(c[1], m[1], -.2)]],
					fino: true,
					t: 2
				});
			}
		}
	}
	if (o.borda) {
		const i = o.borda > 0 ? n - 1 : 0;
		d.push({
			p: T[i].slice(1).map((p) => [p[0] - o.borda * E * .6, p[1]]),
			c: true,
			e: E,
			t: 1
		});
	}
	return {
		fs: [chapa(beira(T), 1)],
		k: CARVAO.k,
		t: CARVAO.t,
		dep: d,
		mudo: true
	};
};
const gola = (g) => {
	const Y = g.yaw * Math.PI / 180;
	const I = (g.inc ?? 0) * Math.PI / 180;
	const d = g.falta ?? .22;
	const so = g.solto ?? 0;
	const p = [];
	const z = [];
	for (let i = 0; i < 19; i++) {
		const s = i / 18 * 2 - 1;
		const f = Math.PI + s * (Math.PI - d);
		const ax = g.rx * Math.sin(f) * Math.cos(Y) + g.rz * Math.cos(f) * Math.sin(Y);
		const az = g.rz * Math.cos(f) * Math.cos(Y) - g.rx * Math.sin(f) * Math.sin(Y);
		const ay = -(g.nuca ?? .2) * g.rx * (1 - Math.abs(Math.sin(f)));
		const bx = -s * (g.larg ?? g.rx);
		const by = .16 * (g.larg ?? 0) * (1 - s * s);
		p.push([mix(g.x + ax * Math.cos(I) - ay * Math.sin(I), (g.sx ?? g.x) + bx, so), mix(g.y + ax * Math.sin(I) + ay * Math.cos(I), (g.sy ?? g.y) + by, so)]);
		z.push(az);
	}
	return {
		p,
		z
	};
};
const abasDoManto = (T, z, o = {}) => {
	if (o.tudo) return {
		tras: [],
		frente: [parteDoPano(T, { remendo: o.remendo ? [13, 5.4] : void 0 })]
	};
	const r = {
		tras: [],
		frente: []
	};
	let a = 0;
	while (a < T.length) {
		let b = a;
		while (b + 1 < T.length && z[b + 1] >= 0 === z[a] >= 0) b++;
		const cima = z[a] >= 0;
		const i0 = Math.max(0, a - (cima ? 1 : 0));
		const i1 = Math.min(T.length - 1, b + (cima ? 1 : 0));
		if (i1 > i0) {
			const L = T.slice(i0, i1 + 1);
			const m = 13 - i0;
			const pt = parteDoPano(L, {
				remendo: cima && o.remendo && m >= 0 && m < L.length - 2 ? [m, 5.4] : void 0,
				longe: !cima
			});
			if (cima) r.frente.push(pt);
			else r.tras.push({
				...pt,
				k: .05
			});
		}
		a = b + 1;
	}
	return r;
};
const cabecao = (g, R) => {
	const Y = g.yaw * Math.PI / 180;
	const I = (g.inc ?? 0) * Math.PI / 180;
	const w = Math.hypot(g.rx * Math.cos(Y), g.rz * Math.sin(Y));
	const at = (a, b) => [g.x + a * Math.cos(I) - b * Math.sin(I), g.y + a * Math.sin(I) + b * Math.cos(I)];
	return {
		fs: [chapa([
			at(-.3 * w, -.62 * R),
			at(-.78 * w, -.22 * R),
			at(-1.03 * w, .35 * R),
			at(-1.04 * w, 1.1 * R),
			at(0, mix(.35, 1.5, Math.abs(Math.sin(Y))) * R),
			at(1.04 * w, 1.1 * R),
			at(1.03 * w, .35 * R),
			at(.78 * w, -.22 * R),
			at(.3 * w, -.62 * R)
		], 2)],
		k: CARVAO.k,
		t: CARVAO.t,
		mudo: true
	};
};
const capuz = (x, y, R, o) => {
	const s = Math.sin(o.yaw * Math.PI / 180);
	const c = Math.cos(o.yaw * Math.PI / 180);
	const a = o.ang ?? 0;
	const W = o.largo ?? 1;
	const at = (p, q) => {
		const m = p * R * W;
		const n = q * R;
		const g = a * Math.PI / 180;
		return [x + m * Math.cos(g) - n * Math.sin(g), y + m * Math.sin(g) + n * Math.cos(g)];
	};
	const b = -s * .24;
	const fora = [
		[.1 + b, -1.42],
		[.72 + b * .8, -1.2],
		[1.08 + b * .7, -.62],
		[1.14 + b * .5, .1],
		[1.06 + b * .3, .82],
		[1.32, 1.42],
		[1.62, 1.86],
		[0, 2.3],
		[-1.62, 1.86],
		[-1.32, 1.42],
		[-1.06 + b * .3, .82],
		[-1.14 + b * .5, .1],
		[-1.08 + b * .7, -.62],
		[-.72 + b * .8, -1.2],
		[-.1 + b, -1.42]
	].map(([p, q]) => at(p, q));
	const d = [];
	const ps = [{
		fs: [chapa(fora, 2)],
		k: CARVAO.k,
		t: CARVAO.t,
		dep: d,
		mudo: true
	}];
	for (const [p, q, r] of [
		[
			-.9,
			-.5,
			.35
		],
		[
			-.5,
			-1,
			.7
		],
		[
			.5,
			-1,
			.7
		],
		[
			.9,
			-.5,
			.35
		]
	]) d.push({
		p: [
			at(p + b, q),
			at(p * .92 + b * 1.4, q + .55),
			at(p * 1.02 + b, q + 1.1 + r)
		],
		c: true,
		fino: true,
		t: 5
	});
	for (const m of [-1, 1]) d.push({
		p: [
			at(m * .95, 1.05),
			at(m * .5, 1.6),
			at(0, 1.82)
		],
		c: true,
		fino: true,
		t: 5
	});
	if (c > -.45) {
		const mx = s * .74;
		const lw = .72 * Math.max(.2, .28 + .72 * c);
		const oval = Array.from({ length: 21 }, (_, k) => {
			const g = k / 20 * Math.PI * 2;
			const f = Math.cos(g);
			return [mx + Math.sin(g) * lw * (f < 0 ? .86 : 1) + s * .1 * f, .06 - f * (f > 0 ? 1.12 : 1.02)];
		});
		const dentro = oval.map(([p, q]) => at(p, q));
		d.push({
			f: oval.map(([p, q]) => at(mx + (p - mx) * 1.24, q * 1.12 + .02)),
			k: .62,
			t: 5
		}, {
			p: oval.map(([p, q]) => at(mx + (p - mx) * 1.24, q * 1.12 + .02)),
			c: true,
			fino: true,
			t: 1
		}, {
			f: dentro,
			k: 0
		}, {
			p: dentro,
			c: true,
			e: .09 * R,
			t: 2
		});
	}
	return ps;
};
const capuzCaido = (x, y, R, l, bal = 0, ang = 0) => {
	const f = Math.abs(l);
	const [ca, sa] = [Math.cos(ang * Math.PI / 180), Math.sin(ang * Math.PI / 180)];
	const at = (p, q) => {
		const a = p * R * (l < 0 ? -1 : 1);
		const b = q * R;
		return [x + a * ca - b * sa, y + a * sa + b * ca];
	};
	const saco = [
		[-.9 + .1 * f, -.75],
		[.7 - .5 * f, -.75],
		[1.25 - .7 * f, -.2],
		[1.3 - .8 * f, .6],
		[0, .9],
		[-1.35 - .35 * f, .95 + .5 * f + bal],
		[-1.45 - .5 * f, .1 + bal * .6]
	].map(([p, q]) => at(p, q));
	const gola = [
		[-1.25 - .1 * f, -.1],
		[-.85, -.32],
		[-.62 - .1 * f, .1],
		[.05 + .25 * f, .5],
		[.62 + .12 * f, .12],
		[.88, -.22],
		[1.25 - .1 * f, .05],
		[1.05, .72],
		[.3 + .2 * f, 1.12],
		[-.75, .95]
	].map(([p, q]) => at(p, q));
	return {
		tras: {
			fs: [chapa(saco, 2)],
			k: .3,
			t: 4,
			mudo: true,
			dep: [{
				p: [
					at(-1.2 - .3 * f, .1),
					at(-.95 - .3 * f, .55 + bal),
					at(-.5, .75)
				],
				c: true,
				fino: true,
				t: 5
			}]
		},
		frente: {
			fs: [chapa(gola, 2)],
			k: .3,
			t: 4,
			mudo: true,
			dep: [{
				p: [
					at(-1.02, .18),
					at(-.4, .66),
					at(.15 + .2 * f, .84),
					at(.7, .55),
					at(1, .2)
				],
				c: true,
				fino: true,
				t: 0
			}, {
				p: [
					at(-.85, .5),
					at(-.2, .92),
					at(.4, .95)
				],
				c: true,
				fino: true,
				t: 5
			}]
		}
	};
};
const pedacos = (x, y, h, p, r) => {
	let c = null;
	figura(x, y, h, p, {
		...r,
		coleta: (q) => c = q
	});
	return c;
};
const estica = (c, x0, k) => {
	const fx = (p) => [x0 + (p[0] - x0) * k, ...p.slice(1)];
	const P = (p) => fx(p);
	const it = (i) => "f" in i ? {
		...i,
		f: i.f.map(fx)
	} : "p" in i ? {
		...i,
		p: i.p.map(fx)
	} : i;
	return {
		...c,
		ps: c.ps.map((q) => ({
			...q,
			fs: q.fs.map((f) => (d) => f(d).map(fx)),
			dep: q.dep?.map(it),
			nos: q.nos?.map(fx)
		})),
		cab: P(c.cab),
		pesc: P(c.pesc),
		oE: P(c.oE),
		oD: P(c.oD),
		bE: c.bE.map(P),
		bD: c.bD.map(P),
		pE: c.pE.map(P),
		pD: c.pD.map(P),
		quad: P(c.quad)
	};
};
const guarda = (f) => {
	let a = NaN;
	let b = NaN;
	let c = null;
	return (t) => {
		if (!c || t !== a || HORA.t !== b) {
			a = t;
			b = HORA.t;
			c = f(t);
		}
		return c;
	};
};
const maoDe = (c, la) => c.ps.filter((q) => q.la === la).slice(0, 1).map((q) => ({
	...q,
	fs: q.fs.slice(1),
	k: .86
}));
const bracoDe = (c, la, manga = false) => c.ps.filter((q) => q.la === la).slice(0, manga ? 9 : 1);
const semBracos = (c) => ({
	baixo: c.ps.slice(0, c.iPesc).filter((q) => !q.br),
	tronco: c.ps.slice(c.iPesc, c.iCab),
	cabeca: c.ps.slice(c.iCab, c.iFim)
});
const bloco = (ps, h, e = .0105, fio = .0045) => corpoSo(ps, e * h, e * h * .9, true, fio * h);
const ancas = (c) => ({
	fs: [...[c.pE, c.pD].map((p) => tubo([
		[...p[0], .054 * c.h],
		[...p[1], .044 * c.h],
		[
			mix(p[1][0], p[2][0], .3),
			mix(p[1][1], p[2][1], .3),
			.036 * c.h
		]
	])), tubo([[
		(c.oE[0] + c.oD[0]) / 2,
		(c.oE[1] + c.oD[1]) / 2 + .05 * c.h,
		.08 * c.h
	], [...c.quad, .084 * c.h]])],
	k: CARVAO.k,
	t: CARVAO.t,
	mudo: true
});
const lados$1 = (c, y, folga = 1) => {
	const h = c.h;
	let a = 1e9;
	let b = -1e9;
	const poe = (x, r) => {
		a = Math.min(a, x - r);
		b = Math.max(b, x + r);
	};
	const ln = (p, rs) => {
		for (let k = 0; k + 1 < p.length; k++) {
			const [m, n] = [p[k], p[k + 1]];
			if (m[1] <= y && y <= n[1] || n[1] <= y && y <= m[1]) {
				const u = Math.abs(n[1] - m[1]) < .001 ? .5 : (y - m[1]) / (n[1] - m[1]);
				poe(mix(m[0], n[0], u), mix(rs[k], rs[k + 1], u) * h);
				if (Math.abs(n[1] - m[1]) < .09 * h) {
					poe(m[0], rs[k] * h);
					poe(n[0], rs[k + 1] * h);
				}
			}
		}
	};
	const dob = cl((.42 * h - Math.abs(c.pE[2][1] - c.pE[0][1])) / (.2 * h));
	const q = .062 * folga * (1 + .65 * dob);
	ln(c.pE, [
		q,
		.05,
		.045
	]);
	ln(c.pD, [
		q,
		.05,
		.045
	]);
	const o = [(c.oE[0] + c.oD[0]) / 2, (c.oE[1] + c.oD[1]) / 2];
	ln([o, c.quad], [.1, .088]);
	if (a > b) {
		if (y < o[1]) poe(o[0], .1 * h);
		else for (const q of [c.pE[2], c.pD[2]]) poe(q[0], .05 * h);
	}
	return [a, b];
};
const porFora = (g, c) => {
	if ((g.solto ?? 0) > .35) return [];
	const Y = g.yaw * Math.PI / 180;
	const w = Math.hypot(g.rx * Math.cos(Y), g.rz * Math.sin(Y));
	const macio = (y) => {
		let [a, b, n] = [
			0,
			0,
			0
		];
		for (let k = -3; k <= 3; k++) {
			const p = 4 - Math.abs(k);
			const l = lados$1(c, y + k * .06 * c.h);
			a += l[0] * p;
			b += l[1] * p;
			n += p;
		}
		const l = lados$1(c, y);
		return [Math.min(a / n, l[0]), Math.max(b / n, l[1])];
	};
	const r = [];
	gola({
		...g,
		inc: 0,
		solto: 0
	}).p.forEach((q, i) => {
		const f = (q[0] - g.x) / w;
		if (Math.abs(f) > .3) r.push({
			p: 0,
			i,
			lado: Math.sign(f),
			x: (y) => {
				const [a, b] = macio(y);
				const m = (a + b) / 2;
				return m + (f > 0 ? b - m : a - m) * Math.min(1, Math.abs(f) * 1.03);
			}
		});
	});
	return r;
};
const cotovelo = (o, m, l1, l2, lado) => {
	const [dx, dy] = [m[0] - o[0], m[1] - o[1]];
	const D = cl(Math.hypot(dx, dy), Math.abs(l1 - l2) + .001, l1 + l2 - .001);
	const a = Math.atan2(dx, dy) + lado * Math.acos(cl((l1 * l1 + D * D - l2 * l2) / (2 * l1 * D), -1, 1));
	return [o[0] + Math.sin(a) * l1, o[1] + Math.cos(a) * l1];
};
const manga = (cam, L, r, mao, o = {}) => {
	let q = [cam[0], ...cam.slice(1).flatMap((p, i) => [.36, .68].map((u) => [mix(cam[i][0], p[0], u), mix(cam[i][1], p[1], u)]).concat([[p[0], p[1]]]))];
	for (let k = 0; k < 3; k++) q = [
		q[0],
		...q.slice(0, -1).flatMap((p, i) => [[mix(p[0], q[i + 1][0], .25), mix(p[1], q[i + 1][1], .25)], [mix(p[0], q[i + 1][0], .75), mix(p[1], q[i + 1][1], .75)]]),
		q[q.length - 1]
	];
	const ac = [0];
	for (let i = 1; i < q.length; i++) ac.push(ac[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]));
	const S = Math.min(L, ac[ac.length - 1] * .97);
	const em = (d) => {
		let i = 1;
		while (i < ac.length - 1 && ac[i] < d) i++;
		const u = (d - ac[i - 1]) / (ac[i] - ac[i - 1] || 1);
		return [mix(q[i - 1][0], q[i][0], u), mix(q[i - 1][1], q[i][1], u)];
	};
	const n = 18;
	const A = [];
	const B = [];
	let u = [0, 1];
	for (let k = 0; k <= n; k++) {
		const f = k / n;
		const p = em(f * S);
		const e = .06 * S;
		const [a, b] = [em(Math.max(0, f * S - e)), em(Math.min(S, f * S + e))];
		const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
		u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
		const N = [-u[1], u[0]];
		const R = r * mix(o.r0 ?? 1.2, 1, suave(f * 2.2)) * (1 + .12 * suave((f - .7) / .3));
		const g = (o.peso ?? 0) * suave(f * 1.25);
		const bl = (o.bal ?? 0) * f * f;
		A.push([p[0] + N[0] * (R + g * Math.max(0, N[1])) + bl * Math.max(0, N[1]), p[1] + N[1] * (R + g * Math.max(0, N[1]))]);
		B.push([p[0] - N[0] * (R + g * Math.max(0, -N[1])) + bl * Math.max(0, -N[1]), p[1] - N[1] * (R + g * Math.max(0, -N[1]))]);
	}
	const [a, b] = [A[n], B[n]];
	const c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
	const h = [(a[0] - b[0]) / 2, (a[1] - b[1]) / 2];
	const H = Math.hypot(h[0], h[1]);
	const f = .4 * H;
	const oval = (e, a0, a1, m = 18) => Array.from({ length: m + 1 }, (_, k) => {
		const g = mix(a0, a1, k / m);
		return [c[0] + h[0] * e * Math.cos(g) + u[0] * f * e * Math.sin(g), c[1] + h[1] * e * Math.cos(g) + u[1] * f * e * Math.sin(g)];
	});
	const T = Math.PI * 2;
	const E = r * .13;
	const d = o.longe ? [] : [{
		p: A.slice(5),
		c: true,
		e: E,
		t: 1
	}, {
		p: B.slice(5),
		c: true,
		e: E,
		t: 1
	}];
	for (const [k, m] of [[7, .5], [10, .62]]) d.push({
		p: [
			A[k],
			[mix(A[k][0], B[k][0], m * .6), mix(A[k][1], B[k][1], m * .6)],
			[mix(A[k + 2][0], B[k + 2][0], m), mix(A[k + 2][1], B[k + 2][1], m)]
		],
		c: true,
		fino: true,
		t: 5
	});
	const pano = {
		fs: [chapa([...A, ...B.reverse()], 0)],
		k: CARVAO.k,
		t: CARVAO.t,
		dep: d,
		mudo: true
	};
	const boca = {
		fs: [chapa(oval(1, 0, T).slice(0, -1), 0)],
		k: 0,
		mudo: true,
		dep: [{
			p: oval(.97, 0, T),
			c: true,
			e: E * 1.25,
			t: 1
		}]
	};
	if (!mao.length) return [pano, boca];
	const F = ac[ac.length - 1];
	const rp = o.pulso ?? r * .38;
	const ante = tubo([
		0,
		.35,
		.7,
		1
	].map((g) => [...em(mix(S * .98, F, g)), rp * mix(1.5, 1, g)]));
	const pele = [{
		...mao[0],
		fs: [ante, ...mao[0].fs]
	}, ...mao.slice(1)];
	const fundo = [...oval(.86, Math.PI, T, 12), ...oval(.86, 0, Math.PI, 12).map(([x, y]) => {
		const s = (x - c[0]) * u[0] + (y - c[1]) * u[1];
		return [x - u[0] * s * .72, y - u[1] * s * .72];
	})];
	const Hs = Math.min(H, (F - S * .98) * .62);
	const sb = Array.from({ length: 9 }, (_, k) => [
		k * .13,
		(k + 1) * .13,
		.86 * (1 - k / 9) ** 1.3
	]).map(([g0, g1, k]) => {
		const [p, q] = [em(Math.min(F, S * .98 + g0 * Hs)), em(Math.min(F, S * .98 + g1 * Hs))];
		const w = rp * 1.42;
		const N = [-u[1] * w, u[0] * w];
		return {
			f: [
				[p[0] + N[0], p[1] + N[1]],
				[q[0] + N[0], q[1] + N[1]],
				[q[0] - N[0], q[1] - N[1]],
				[p[0] - N[0], p[1] - N[1]]
			],
			k,
			x: true
		};
	});
	const w = o.contorno ?? 0;
	return [
		pano,
		boca,
		...w > 0 ? [{
			fs: pele[0].fs.map((g) => (e) => e > 0 ? [] : g(w)),
			k: 0,
			mudo: true
		}] : [],
		...pele,
		{
			fs: [(e) => e > 0 ? [] : fundo],
			k: 0,
			mudo: true,
			dep: [...sb, {
				p: oval(.97, Math.PI, T, 12),
				c: true,
				e: E * 1.25,
				t: 1
			}]
		}
	];
};
const agarra = (p, u, h, aperta = 1) => {
	const N = u[0] >= -.6 ? [u[1], -u[0]] : [-u[1], u[0]];
	const at = (a, b) => [p[0] + (u[0] * a + N[0] * b) * h, p[1] + (u[1] * a + N[1] * b) * h];
	const pulso = at(-.012, -.056);
	const fs = [tubo([
		[...pulso, .017 * h],
		[...at(-.004, -.036), .023 * h],
		[...at(0, -.02), .0265 * h]
	])];
	const dep = [];
	const I = [
		-1.5,
		-.5,
		.5,
		1.5
	];
	const L = [
		.024,
		.029,
		.028,
		.022
	];
	I.forEach((i, k) => fs.push(tubo([
		[...at(i * .0145, -.02), .0085 * h],
		[...at(i * .0145, mix(0, L[k] * .6, aperta)), .0092 * h],
		[...at(i * .0145 + .002, mix(.012, L[k], aperta)), .0084 * h]
	])));
	fs.push(tubo([
		[...at(-.02, -.03), .0085 * h],
		[...at(-.034, -.016), .0075 * h],
		[...at(-.037, .001), .0062 * h]
	]));
	for (const i of [
		-1,
		0,
		1
	]) dep.push({
		p: [at(i * .0145, -.014), at(i * .0145 + .001, .034)],
		apaga: true,
		e: .0034 * h
	});
	dep.push({
		p: [at(-.0265, -.02), at(-.0285, -.004)],
		apaga: true,
		e: .0042 * h
	});
	return {
		pele: {
			fs,
			k: .86,
			dep
		},
		pulso
	};
};
const daGola = (pesc, b) => [[mix(pesc[0], b[0][0], .5), mix(pesc[1], b[0][1], .72)], ...b];
const mangasVazias = (T, L, r) => [1, 17].flatMap((i) => {
	const s = T[i][0][0] < T[9][0][0] ? -1 : 1;
	const q = [
		T[i][0],
		T[i][2],
		T[i][4],
		T[i][6]
	].map((p, k) => [p[0] + s * r * [
		0,
		.35,
		.5,
		.45
	][k], p[1] + r * .7]);
	return manga(q, L, r * .86, [], { r0: 1 });
});
const giz = (a, b, e) => [{
	p: [a, b],
	apaga: true,
	e: e * 1.9,
	reto: true
}, {
	p: [a, b],
	e,
	t: 3,
	reto: true
}];
// src/ui/conto/parede5.ts
var parede5_exports = /* @__PURE__ */ __exportAll({
	LETRAS: () => LETRAS,
	aoLongo: () => aoLongo,
	atras5: () => atras5,
	desviaJuntas: () => desviaJuntas,
	grande5: () => grande5,
	naParede: () => naParede,
	noMuro: () => noMuro,
	pagina: () => pagina,
	pedaco: () => pedaco,
	ponta5: () => ponta5,
	risca5: () => risca5,
	umaFrase: () => umaFrase
});
const LETRAS = [
	{
		u: .0235,
		ax: 1,
		ay: 1,
		inc: 0,
		sobe: 0,
		torta: 0,
		e: .18,
		letra: .8,
		pal: 1.7,
		frase: 6
	},
	{
		u: .0235,
		ax: .94,
		ay: 1,
		inc: 0,
		sobe: .055,
		torta: 0,
		e: .18,
		letra: .55,
		pal: 1.25,
		frase: 5.4
	},
	{
		u: .0235,
		ax: .78,
		ay: 1.22,
		inc: .3,
		sobe: 0,
		torta: 0,
		e: .17,
		letra: 1.2,
		pal: 2.5,
		frase: 7.5
	},
	{
		u: .0165,
		ax: .95,
		ay: 1,
		inc: 0,
		sobe: 0,
		torta: .34,
		e: .17,
		letra: .5,
		pal: 1.1,
		frase: 5
	},
	{
		u: .0245,
		ax: 1.2,
		ay: 1,
		inc: 0,
		sobe: 0,
		torta: 0,
		e: .24,
		letra: .85,
		pal: 1.65,
		frase: 6
	}
];
const FORMA = 1.65;
const CANTO = {
	full: [
		[-1, -1],
		[-1, 1],
		[1, 1],
		[1, -1],
		[-1, -1]
	],
	U: [
		[-1, -1],
		[-1, 1],
		[1, 1],
		[1, -1]
	],
	N: [
		[-1, 1],
		[-1, -1],
		[1, -1],
		[1, 1]
	],
	R: [
		[1, -1],
		[-1, -1],
		[-1, 1],
		[1, 1]
	],
	L: [
		[-1, -1],
		[1, -1],
		[1, 1],
		[-1, 1]
	]
};
const cel = (i) => [i % 3 - 1, Math.floor(i / 3) - 1];
const riscos = (g) => {
	const m = (q) => q.map(([a, b]) => [a * FORMA, b * FORMA]);
	const o = [];
	if (g.F === "V") o.push({ p: m([[-1, -1], [-1, 1]]) }, { p: m([[1, -1], [1, 1]]) });
	else if (g.F) o.push({ p: m(CANTO[g.F]) });
	for (const [a, b] of g.l) o.push({ p: [cel(a), cel(b)] });
	for (const i of g.ring) o.push({ p: Array.from({ length: 13 }, (_, k) => {
		const a = k / 12 * Math.PI * 2;
		return [cel(i)[0] + .42 * Math.sin(a), cel(i)[1] - .42 * Math.cos(a)];
	}) });
	for (const i of g.p) o.push({
		p: [cel(i)],
		r: g.big.includes(i) ? .38 : g.s ? .2 : .27
	});
	return o;
};
const compr = (p) => p.slice(1).reduce((s, q, i) => s + Math.hypot(q[0] - p[i][0], q[1] - p[i][1]), 0);
const ao = (p, u) => {
	let d = compr(p) * cl(u);
	for (let i = 1; i < p.length; i++) {
		const l = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
		if (d <= l && l > 0) return [mix(p[i - 1][0], p[i][0], d / l), mix(p[i - 1][1], p[i][1], d / l)];
		d -= l;
	}
	return p[p.length - 1];
};
const lados = (g) => {
	let a = 9;
	let b = -9;
	for (const r of riscos(g)) for (const [x] of r.p) {
		a = Math.min(a, x - (r.r ?? 0));
		b = Math.max(b, x + (r.r ?? 0));
	}
	return [a, b];
};
const NUNCA = -1e9;
const umaFrase = (ws, x, y, h, L, grande = 1) => {
	const gs = [];
	let w = x;
	ws.forEach((id, n) => glyphsOf(id).forEach((g, j) => {
		const k = n === 0 ? grande : 1;
		const u = L.u * h * k;
		if (gs.length) w += (j ? L.letra : L.pal) * L.u * h * L.ax * (n === 1 && j === 0 ? Math.min(2, grande ** .5) : 1);
		const [a, b] = lados(g);
		const cx = w - a * u * L.ax;
		const cy = y - (w - x) * L.sobe + (L.torta ? L.torta * u * Math.sin(w * 1.7 + y) : 0);
		w = cx + b * u * L.ax;
		gs.push({
			x: cx,
			y: cy,
			u,
			L,
			tr: riscos(g).map((r) => ({
				...r,
				t0: NUNCA,
				t1: NUNCA
			})),
			a: cx + a * u * L.ax,
			b: w,
			id
		});
	}));
	return {
		gs,
		x0: x,
		x1: w,
		frases: [{
			ws,
			x0: x,
			x1: w,
			y
		}]
	};
};
const junta = (ts) => ({
	gs: ts.flatMap((t) => t.gs),
	x0: Math.min(...ts.map((t) => t.x0)),
	x1: Math.max(...ts.map((t) => t.x1)),
	frases: ts.flatMap((t) => t.frases)
});
const larg = (ws, h, L) => umaFrase(ws, 0, 0, h, L).x1;
const pagina = (n, x0, fim, ys, h, o = {}) => {
	const F = PAREDE5[n];
	const L = LETRAS[n];
	let k = o.ult ?? F.length - 1;
	const ts = [];
	for (let r = ys.length - 1; r >= 0; r--) {
		let x = fim[r];
		for (let c = 0; o.quantas ? c < o.quantas[r] : x > x0;) {
			const ws = F[(k % F.length + F.length) % F.length];
			const w = larg(ws, h, L);
			const p = (o.pula ?? []).find((q) => q[0] === r && x > q[1] && x - w < q[2]);
			if (p) {
				x = p[1];
				continue;
			}
			ts.unshift(umaFrase(ws, x - w, ys[r], h, L));
			x -= w + L.frase * L.u * h * L.ax;
			k--;
			c++;
		}
	}
	return junta(ts);
};
const pedaco = junta;
const grande5 = (n, x, y, u) => {
	const L = LETRAS[n];
	const h = u / L.u;
	return aoLongo(umaFrase(["voce"], x - FORMA * u * L.ax, y, h, L), 0, 1);
};
const aoLongo = (T, t0, t1) => {
	const R = T.gs.flatMap((g) => g.tr.map((r) => ({
		g,
		r
	})));
	const quanto = (r) => r.r ? .9 : .5 + compr(r.p);
	const voo = R.map((q, i) => {
		if (!i) return 0;
		const a = R[i - 1];
		const [x0, y0] = noMuro(a.g, a.r.p[a.r.p.length - 1]);
		const [x1, y1] = noMuro(q.g, q.r.p[0]);
		return .5 + .55 * Math.hypot(x1 - x0, y1 - y0) / q.g.u;
	});
	const tot = R.reduce((s, q, i) => s + quanto(q.r) + voo[i], 0);
	let t = 0;
	const hora = /* @__PURE__ */ new Map();
	R.forEach((q, i) => {
		t += voo[i];
		const a = t;
		t += quanto(q.r);
		hora.set(q.r, [mix(t0, t1, a / tot), mix(t0, t1, t / tot)]);
	});
	return {
		...T,
		gs: T.gs.map((g) => ({
			...g,
			tr: g.tr.map((r) => {
				const [a, b] = hora.get(r);
				return {
					...r,
					t0: a,
					t1: b
				};
			})
		}))
	};
};
const noMuro = (g, [a, b]) => [g.x + (a * g.L.ax - b * g.L.ay * g.L.inc) * g.u, g.y + b * g.L.ay * g.u];
const ponta5 = (T, t) => {
	let ant;
	for (const g of T.gs) for (const r of g.tr) {
		if (t < r.t0) {
			if (!ant) return noMuro(g, r.p[0]);
			const a = noMuro(ant.g, ant.r.p[ant.r.p.length - 1]);
			const b = noMuro(g, r.p[0]);
			const u = suave((t - ant.r.t1) / Math.max(1e-6, r.t0 - ant.r.t1));
			return [mix(a[0], b[0], u), mix(a[1], b[1], u) - .12 * Math.hypot(b[0] - a[0], b[1] - a[1]) * Math.sin(Math.PI * u)];
		}
		if (t < r.t1) return noMuro(g, ao(r.p, (t - r.t0) / (r.t1 - r.t0)));
		ant = {
			g,
			r
		};
	}
	return ant ? noMuro(ant.g, ant.r.p[ant.r.p.length - 1]) : [0, 0];
};
const atras5 = (T, t) => {
	let s = 0;
	for (let k = -4; k <= 4; k++) s += ponta5(T, t + k * .14)[0];
	return s / 9;
};
const risca5 = (T, t) => T.gs.some((g) => g.tr.some((r) => t >= r.t0 && t < r.t1));
const desviaJuntas = (T) => (ya, yb, x) => {
	const gs = T.gs.filter((g) => g.y + FORMA * g.u * g.L.ay > ya && g.y - FORMA * g.u * g.L.ay < yb);
	const mal = (q) => gs.reduce((s, g) => {
		const f = .35 + Math.abs(FORMA * g.L.inc * g.L.ay * g.u);
		return s + (q > g.a && q < g.b ? 1 + 4 * Math.min(q - g.a, g.b - q) / (g.b - g.a) : q > g.a - f && q < g.b + f ? .3 : 0);
	}, 0);
	let melhor = x;
	let m = mal(x);
	for (let d = .3; d < 9 && m; d += .3) for (const q of [x - d, x + d]) {
		const v = mal(q);
		if (v < m) {
			m = v;
			melhor = q;
		}
	}
	return melhor;
};
const FORCA = [
	[
		4,
		4,
		4,
		4
	],
	[
		4,
		4,
		4,
		5
	],
	[
		4,
		5,
		5,
		0
	],
	[
		5,
		0,
		0,
		1
	],
	[
		5,
		0,
		1,
		1
	],
	[
		0,
		1,
		2,
		2
	],
	[
		5,
		1,
		2,
		3
	]
];
const naParede = (Ts, C, t, forca) => {
	let D = null;
	const pix = (X, Y, Q) => {
		if (!D) {
			const { bx, by, sc, W, H } = Q;
			const M = D = new Int8Array(W * H).fill(-9);
			const X0 = (x) => bx + (60 + (x - C.x) * C.z) * sc;
			const Y0 = (y) => by + (25 + (y - C.y) * C.z) * sc;
			const poe = (x, y, v) => {
				if (x >= 0 && y >= 0 && x < W && y < H) M[y * W + x] = v;
			};
			for (const T of Ts) for (const g of T.gs) {
				const xm = X0((g.a + g.b) / 2);
				const lp = (g.b - g.a) * C.z * sc;
				if (xm < -lp || xm > W + lp) continue;
				const f = forca(g.x, g.y);
				if (f <= .03) continue;
				const nv = FORCA[Math.min(FORCA.length - 1, Math.floor(cl(f) * FORCA.length))];
				const ux = Math.max(1.5, g.u * g.L.ax * C.z * sc);
				const uy = Math.max(1.5, g.u * g.L.ay * C.z * sc);
				const ox = Math.round(X0(g.x));
				const oy = Math.round(Y0(g.y));
				const u = Math.min(ux, uy);
				const gr = Math.max(1, Math.round(Math.sqrt(ux * uy) * g.L.e * (g.u > 1.8 * g.L.u * 46 ? .8 : 1)));
				const px = ([a, b]) => [ox + Math.round(a * ux) - Math.round(b * uy * g.L.inc), oy + Math.round(b * uy)];
				const ld = [];
				const ps = [];
				for (const r of g.tr) {
					if (t <= r.t0) continue;
					const k = r.t1 > r.t0 ? cl((t - r.t0) / (r.t1 - r.t0)) : 1;
					if (r.r) {
						ps.push([...px(r.p[0]), Math.max(gr * .75, 1, u * r.r * (.4 + .6 * k))]);
						continue;
					}
					const L = compr(r.p) * k;
					let l = 0;
					for (let i = 1; i < r.p.length && l < L; i++) {
						const d = Math.hypot(r.p[i][0] - r.p[i - 1][0], r.p[i][1] - r.p[i - 1][1]);
						const [a, b] = [px(r.p[i - 1]), px(r.p[i])];
						const v = cl((L - l) / d);
						const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1);
						for (let c = 0; c <= Math.round(n * v); c++) ld.push([Math.round(a[0] + (b[0] - a[0]) * c / n), Math.round(a[1] + (b[1] - a[1]) * c / n)]);
						l += d;
					}
				}
				const m = Math.max(1, Math.round(u * .07));
				const lo = -Math.floor((gr - 1) / 2);
				const grao = (x, y) => {
					const h = hash((x - ox) * 7 + 5, (y - oy) * 13 + ox);
					return nv[h < .05 ? 0 : h < .26 ? 1 : h < .55 ? 2 : 3];
				};
				if (u > 5) {
					for (const [x, y] of ld) for (let b = lo - m; b < lo + gr + m; b++) for (let a = lo - m; a < lo + gr + m; a++) poe(x + a, y + b, -2);
					for (const [x, y, r] of ps) for (let b = -Math.ceil(r + m); b <= r + m; b++) for (let a = -Math.ceil(r + m); a <= r + m; a++) if (a * a + b * b <= (r + m) ** 2) poe(x + a, y + b, -2);
				}
				for (const [x, y] of ld) for (let b = lo; b < lo + gr; b++) for (let a = lo; a < lo + gr; a++) poe(x + a, y + b, grao(x + a, y + b));
				for (const [x, y, r] of ps) for (let b = -Math.ceil(r); b <= r; b++) for (let a = -Math.ceil(r); a <= r; a++) if (a * a + b * b <= r * r + r * .6) poe(x + a, y + b, grao(x + a, y + b));
			}
		}
		return D[Y * Q.W + X];
	};
	pix.folha = (Q) => (pix(0, 0, Q), D);
	return pix;
};
// src/ui/conto/tamanho.ts
const cam = (c, g) => ({
	...g,
	esc: [
		c.z,
		c.x,
		c.y
	],
	dx: 60 - c.x,
	dy: 25 - c.y
});
const leva = (c, p) => [60 + (p[0] - c.x) * c.z, 25 + (p[1] - c.y) * c.z];
const pedra = (x0, x1, y0, y1, H, sd, luz, junta = (_a, _b, x) => x) => {
	const i = [];
	const n = Math.ceil((y1 - y0) / H);
	for (let r = 0; r < n; r++) {
		const ya = y1 - (r + 1) * H;
		const yb = ya + H;
		let x = x0 - H * 2.4 * hash(r, sd);
		for (let k = 0; x < x1; k++) {
			const w = Math.max(3, junta(ya, yb, x + H * (1.5 + 1.3 * hash(k * 3 + r * 17, sd + 1))) - x);
			const j = .14;
			const P = [
				[x + j, ya + j],
				[x + w - j, ya + j],
				[x + w - j, yb - j],
				[x + j, yb - j]
			];
			const cor = .8 + .36 * hash(k + r * 31, sd + 2);
			const m = Math.max(2, Math.round(w / 2.6));
			const q = Math.max(2, Math.round(H / 2.6));
			for (let a = 0; a < m; a++) for (let b = 0; b < q; b++) {
				const u0 = mix(x + j, x + w - j, a / m);
				const u1 = mix(x + j, x + w - j, (a + 1) / m);
				const v0 = mix(ya + j, yb - j, b / q);
				const v1 = mix(ya + j, yb - j, (b + 1) / q);
				const L = luz((u0 + u1) / 2, (v0 + v1) / 2) * cor;
				const f = [
					[u0, v0],
					[u1, v0],
					[u1, v1],
					[u0, v1]
				];
				i.push({
					f,
					k: Math.min(.96, L * 1.5),
					t: 4
				});
				if (L > .42) i.push({
					f,
					k: Math.min(.92, (L - .42) * 1.6),
					t: 5,
					v: true
				});
			}
			const L = luz(x + w / 2, ya + H * .4);
			if (L > .05) i.push({
				p: [
					[x + .5, ya + .35],
					[x + w * .5, ya + .25],
					[x + w - .5, ya + .35]
				],
				fino: true,
				t: L > .5 ? 0 : L > .22 ? 5 : 4
			}, {
				p: [[x + .35, ya + .5], [x + .35, yb - .6]],
				fino: true,
				t: L > .3 ? 5 : 4
			});
			i.push({
				p: [P[3], P[2]],
				apaga: true,
				e: .3
			}, {
				p: [P[1], P[2]],
				apaga: true,
				e: .26
			});
			const h = hash(k * 7 + r, sd + 5);
			if (h < .24) i.push({
				f: [
					[x, ya],
					[x + 1.6 + h * 4, ya],
					[x + .9, ya + .8],
					[x, ya + 1.5]
				],
				k: 0
			});
			else if (h > .84) {
				let [a, b] = [x + w * (.3 + .4 * hash(k, sd + 8)), ya];
				const p = [[a, b]];
				for (let c = 0; c < 4; c++) {
					a += (hash(c + k * 5, sd) - .5) * 2.2;
					b += H * .17;
					p.push([a, b]);
				}
				i.push({
					p,
					apaga: true,
					fino: true
				});
			}
			if (L > .1) for (let c = 0; c < 5; c++) {
				const a = x + w * (.1 + .8 * hash(c * 3 + k, r + sd));
				const b = ya + H * (.15 + .7 * hash(c * 5 + k, r + sd + 1));
				i.push({
					p: [[a, b], [a + .5, b + .45]],
					fino: true,
					t: L > .45 ? 0 : 4
				});
			}
			x += w;
		}
	}
	return i;
};
const lajes = (x0, x1, y0, y1, fx, luz) => {
	const i = [{
		f: [
			[x0, y0],
			[x1, y0],
			[x1, y1],
			[x0, y1]
		],
		k: 0
	}];
	const F = [
		0,
		.13,
		.32,
		.6,
		1
	];
	const S = 5;
	const X = (n, u) => fx + n * 10 * (1 + 1.25 * u);
	for (let r = 0; r < 4; r++) for (let n = -14; n < 14; n++) {
		const s = r % 2 ? .5 : 0;
		const [a, b] = [mix(y0, y1, F[r]), mix(y0, y1, F[r + 1])];
		const p = [
			[X(n + s, F[r]) + .12, a + .1],
			[X(n + 1 + s, F[r]) - .12, a + .1],
			[X(n + 1 + s, F[r + 1]) - .2, b - .16],
			[X(n + s, F[r + 1]) + .2, b - .16]
		];
		if (p[3][0] > x1 || p[2][0] < x0) continue;
		const m = 6;
		const em = (u, v) => [mix(mix(p[0][0], p[1][0], u), mix(p[3][0], p[2][0], u), v), mix(p[0][1], p[2][1], v)];
		for (let c = 0; c < m; c++) for (let e = 0; e < S; e++) {
			const f = [
				em(c / m, e / S),
				em((c + 1) / m, e / S),
				em((c + 1) / m, (e + 1) / S),
				em(c / m, (e + 1) / S)
			];
			const L = luz((f[0][0] + f[2][0]) / 2, (f[0][1] + f[2][1]) / 2) * (.85 + .3 * hash(n * 5 + r, 3));
			i.push({
				f,
				k: Math.min(.95, L * 1.4),
				t: 4
			});
			if (L > .4) i.push({
				f,
				k: Math.min(.9, (L - .4) * 1.8),
				t: L > .85 ? 0 : 5,
				v: true
			});
		}
		const L = luz((p[0][0] + p[1][0]) / 2, a);
		if (L > .08) i.push({
			p: [p[0], p[1]],
			fino: true,
			t: L > .5 ? 0 : 4
		});
	}
	return i;
};
const banco = (x, y, h, r) => {
	const pe = (a, b, e) => {
		const p = [
			[x + a - e, y],
			[x + a + e, y],
			[x + b + e * .7, y + h],
			[x + b - e * .7, y + h]
		];
		return [
			{
				f: p,
				k: 0
			},
			{
				f: p,
				k: .62,
				t: 0
			},
			{
				p: [...p, p[0]],
				fino: true,
				t: 1
			}
		];
	};
	const T = roda(x, y, r, 18, r * .26);
	const B = [...T.slice(4, 15).map(([a, b]) => [a, b + r * .24]), ...T.slice(4, 15).reverse()];
	return [
		...pe(.1 * r, .12 * r, r * .1),
		{
			p: [[x - r * .78, y + h * .62], [x + r * .78, y + h * .62]],
			e: .5,
			t: 0
		},
		...pe(-.62 * r, -.95 * r, r * .12),
		...pe(.62 * r, .95 * r, r * .12),
		{
			f: B,
			k: 0
		},
		{
			f: B,
			k: .5,
			t: 0
		},
		{
			p: [...B, B[0]],
			fino: true,
			t: 2
		},
		{
			f: T,
			k: 0
		},
		{
			f: T,
			k: .86,
			t: 2
		},
		{
			p: T,
			fino: true,
			t: 3
		},
		{
			p: [
				[x - r * .6, y - .03 * r],
				[x + r * .1, y + .05 * r],
				[x + r * .62, y]
			],
			apaga: true,
			fino: true,
			c: true
		}
	];
};
const VOCE = ["voce"];
const MEIO = 1.65;
const caneta = (x, y, u, k) => {
	const m = MEIO * u;
	if (k < .3) return [x - m, mix(y - m, y + m, k / .3)];
	if (k < .6) return [mix(x - m, x + m, (k - .3) / .3), y + m];
	if (k < .88) return [x + m, mix(y + m, y - m, (k - .6) / .28)];
	return [mix(x + m, x, suave((k - .88) / .07)), mix(y - m, y, suave((k - .88) / .07))];
};
const voce = (x, y, u, k = 1) => {
	if (k <= 0) return void 0;
	const F = frase({
		ws: VOCE,
		x: x - onde(VOCE, u).x[0],
		y,
		u
	});
	if (k >= 1) return F;
	const p = caneta(x, y, u, k);
	const m = MEIO * u;
	return (X, Y, Q) => {
		const a = (X - Q.bx) / Q.sc - x;
		const b = (Y - Q.by) / Q.sc - y;
		if (Math.abs(a) > m + u || Math.abs(b) > m + u) return -9;
		const e = .16 * u;
		let ok = false;
		if (a < -m + e) ok = k >= .3 || b < p[1] - y;
		else if (a > m - e) ok = k > .6 && (b > p[1] - y || k >= .88);
		else if (b > m - e) ok = k >= .6 || k > .3 && a < p[0] - x;
		else ok = k >= .95;
		return ok ? F(X, Y, Q) : -9;
	};
};
const T4 = {
	ergue: .62,
	roda: .9,
	cai: 1.42,
	veste: 1.8,
	larga: 2.3,
	giz: 2.95,
	sobe: 3.42,
	foge: 3.6,
	parede: 3.92,
	agarra: 4.72,
	ponto: 6.2
};
const H4 = 46;
const GY4 = 55;
const BANCO4 = [67, 41.5];
const G4 = {
	x: 76.5,
	y: 13.6,
	u: 3.9
};
const GIZ4 = [59.5, 54.2];
const MANGA = .24;
const MANTO = .735 * H4;
const luz4 = (x, y) => {
	const d = Math.hypot((x - 22) / 62, (y - 34) / 46);
	return cl(.86 - .62 * d) * (y < 6 ? .8 : 1);
};
const k4 = (t) => {
	const a = [
		[T4.parede, 0],
		[4.55, .3],
		[5.45, .6],
		[6.02, .88],
		[T4.ponto, .95],
		[6.6, 1]
	];
	for (let i = 1; i < a.length; i++) if (t < a[i][0]) return mix(a[i - 1][1], a[i][1], cl((t - a[i - 1][0]) / (a[i][0] - a[i - 1][0])));
	return 1;
};
const ROUPA4 = {
	...DA_MANTA,
	manta: false,
	listras: 0,
	cheio: .62
};
const VOLTA4 = 1.6;
const quem4 = (t) => {
	const ag = de(t, 2.3, 2.85) * (1 - de(t, 2.98, 3.4));
	const pux = de(t, T4.agarra, 5.1);
	const k = k4(t);
	const m = caneta(G4.x, G4.y, G4.u, k);
	const safa = pux * (.5 - .5 * Math.cos((t - T4.agarra) * 8.4));
	const x = 50 - 3 * de(t, .1, .8) + 7 * de(t, 3, 3.6) + 4.5 * de(t, T4.foge, 4);
	const yaw = 92 * de(t, 2.05, 2.55);
	const passo = Math.sin(Math.PI * de(t, 3, 3.6));
	let p = {
		le: [-7, -4],
		ld: [7, 4],
		be: [-12, -5],
		bd: [12, 5],
		inc: 0,
		cab: 0
	};
	const c0 = 1 - de(t, .02, .55);
	p = mistura(p, {
		le: [2, -16],
		ld: [20, -2],
		be: [40, 60],
		bd: [40, 60],
		inc: 30,
		cab: 10
	}, c0);
	p.inc = (p.inc ?? 0) - 7 * Math.sin(Math.PI * de(t, .8, 1.15)) + 5 * Math.sin(Math.PI * de(t, 1.12, 1.6));
	p.cab = (p.cab ?? 0) + 9 * de(t, 1.75, 2.05) * (1 - de(t, 2.15, 2.45));
	p = mistura(p, {
		le: [60, -44],
		ld: [52, -34],
		be: [22, 40],
		bd: [30, 20],
		inc: 58,
		cab: 2
	}, ag);
	p = mistura(p, {
		le: [-30 * passo, -34 * passo],
		ld: [26 * passo, 6 * passo],
		be: p.be,
		bd: p.bd,
		inc: 5,
		cab: 0
	}, passo * .85);
	const est = de(t, T4.foge, T4.parede) * (1 - pux);
	p = mistura(p, {
		le: [-3, -4],
		ld: [5, 3],
		be: [-16, 6],
		bd: [0, 0],
		inc: 7,
		cab: -6
	}, est);
	p = mistura(p, {
		le: [30, 6],
		ld: [50, 14],
		be: [0, 0],
		bd: [0, 0],
		inc: -13 - 11 * safa,
		cab: 9 + 5 * safa
	}, pux);
	const ica = de(k, .6, .86) * (1 - .75 * de(k, .89, .95)) * pux;
	p = mistura(p, {
		le: [2, -3],
		ld: [16, 6],
		be: [0, 0],
		bd: [0, 0],
		inc: -5 - 4 * safa,
		cab: 2
	}, ica);
	const abre = de(t, .08, T4.ergue);
	const troca = de(t, T4.roda, T4.cai);
	const cx = x + .4;
	const arco = Math.sin(Math.PI * troca) ** .8;
	const hy = mix(mix(BANCO4[1] - 3, 19.75, abre), 18.85, troca) - 13 * arco - 2.2 * Math.sin(Math.PI * de(t, .66, 1));
	const hx = mix(BANCO4[0] - 3, cx, abre) - 3 * Math.sin(Math.PI * de(t, .7, 1.1));
	const lg = mix(2.4, 10.4, abre) - 2.2 * de(t, 1.3, 1.6);
	const fecha = de(t, 1.52, 1.88);
	const solta = de(t, 2.15, 2.5);
	const peito = [cx, 26.950000000000003];
	const ja = de(t, .1, .4);
	let mE = [mix(mix(x + 1, hx - lg, ja), peito[0] - 1.3, fecha), mix(mix(31, hy, ja), peito[1], fecha)];
	let mD = [mix(hx + lg, peito[0] + 1.6, fecha), mix(hy, peito[1] + 1.4, fecha)];
	const vai = (a, b, u, alto = 0) => [mix(a[0], b[0], u), mix(a[1], b[1], u) - alto * Math.sin(Math.PI * u)];
	mD = vai(mD, [GIZ4[0] - .6, GIZ4[1] - 1.8], de(t, 2.3, T4.giz - .06));
	mD = vai(mD, [BANCO4[0] - 1, BANCO4[1] - 4.6], de(t, 3.02, T4.sobe), 3);
	mD = vai(mD, [m[0] - 1.9, m[1] + 1.1], cl((t - T4.foge) / (T4.parede - T4.foge)) ** 2 * (t > T4.foge ? 1 : 0), -1.5);
	if (t > T4.foge && t < T4.parede) {
		const o = [x + 1.2, 19.950000000000003];
		const d = [mD[0] - o[0], mD[1] - o[1]];
		const l = Math.hypot(d[0], d[1]);
		const f = mix(1, Math.max(1, 16.5 / l), Math.sin(Math.PI * cl((t - T4.foge) / (T4.parede - T4.foge))) ** .5);
		mD = [o[0] + d[0] * f, o[1] + d[1] * f];
	}
	mE = vai(mE, [x + 3.6 + 4.5 * ag, mix(32.85, 45.6, ag)], solta);
	const olha = de(t, 3.72, 4);
	p.cab = (p.cab ?? 0) - 16 * olha * (1 - .4 * pux);
	return {
		x,
		p,
		m: [
			hx,
			hy,
			lg
		],
		r: {
			...ROUPA4,
			rosto: yaw > 45 ? 1 : 0,
			yaw,
			ombros: mix(1, .62, cl(yaw / 90)),
			sobe: 0,
			chora: de(t, 1.72, 1.95) * (1 - de(t, 2.12, 2.3)),
			pontas: de(t, T4.foge + .1, T4.parede) * (1 - pux + ica),
			pegaE: [...mE, yaw > 45 || t > VOLTA4 || t < .2 ? -1 : 1],
			pegaD: [...mD, t > 2.25 ? t > T4.foge ? -1 : 1 : t > VOLTA4 || t < .2 ? 1 : -1],
			pasmo: de(t, 3.75, 3.95) * (1 - .35 * pux),
			semPiscar: t > 3.5 || t > 1.7 && t < 2.3
		}
	};
};
const PEGA4 = 4.62;
const corpo4 = guarda((t) => {
	const q = quem4(t);
	let x = q.x;
	let c = pedacos(x, GY4, H4, q.p, q.r);
	const leva = de(t, 3.95, 4.5);
	if (leva > 0) {
		const pux = de(t, T4.agarra, 5.1);
		const R = .314 * H4 * (.8 - .05 * pux + .13 * pux * (.5 - .5 * Math.cos((t - T4.agarra) * 8.4)));
		const m = q.r.pegaD;
		const dy = m[1] - c.oD[1];
		const falta = m[0] - Math.sqrt(Math.max((.64 * R) ** 2, R * R - dy * dy)) - c.oD[0];
		x += falta * leva;
		c = pedacos(x, GY4, H4, q.p, q.r);
	}
	return c;
});
const gola4 = (t, c) => {
	const q = quem4(t);
	const yaw = q.r.yaw;
	const cai = .022 * H4 * de(t, 1.8, 2.15) * (1 - de(t, 2.3, 2.6));
	return {
		x: (c.oE[0] + c.oD[0]) / 2,
		y: (c.oE[1] + c.oD[1]) / 2 - .4 + cai,
		rx: .135 * H4,
		rz: .112 * H4,
		yaw,
		inc: q.p.inc,
		solto: 1 - de(t, 1.36, 1.72),
		larg: q.m[2],
		sx: q.m[0],
		sy: q.m[1],
		falta: .2
	};
};
const umaVez = (f) => {
	let v;
	return () => v ??= f();
};
const em = (t, f) => {
	const a = HORA.t;
	HORA.t = t;
	const r = f();
	HORA.t = a;
	return r;
};
const pano4 = simula({
	pecas: [{
		n: 19,
		L: Array(19).fill(MANTO),
		barra: 2,
		roda: 1.42
	}],
	T: 6.6,
	antes: 1 / 96,
	ancora: (t) => em(t, () => [gola(gola4(Math.max(0, t), corpo4(Math.max(0, t)))).p]),
	chao: () => 55.3,
	fora: (t) => em(t, () => {
		const u = Math.max(0, t);
		const c = corpo4(u);
		const g = gola4(u, c);
		return porFora(g, c);
	}),
	trava: (t) => t > 1.02 && t < 1.9 ? .93 : .978,
	forma: (t) => .05 * de(t, 1.42, 1.6) * (1 - de(t, 2, 2.5)),
	inicio: (_, i, j, a) => [a[0] + .9 * Math.sin(i * 1.7 + j * 2.1), a[1] + .35 * j + .4 * Math.sin(j * 2.6 + i)],
	sopra: (t, x, y) => 46 * Math.sin(t * 2.1 + x * .16 + y * .05)
});
const cam4 = (t) => {
	const u = de(t, 2.95, 4.1);
	return {
		z: mix(1.02, 1.62, u),
		x: mix(57, 68, u) + 1.5 * de(t, 4.6, 6.4),
		y: mix(24.5, 19.4, u)
	};
};
const TEXTO4$1 = pagina(0, -14, [
	48,
	46.5,
	47.5,
	48.6
], [
	9.2,
	14.1,
	19.6,
	24.5
], H4);
const fundo4 = () => [...pedra(-12, 134, -14, 48, 10.4, 5, luz4, desviaJuntas(TEXTO4$1)), ...lajes(-12, 134, 48, 62, 40, (x, y) => cl(1.2 - .95 * Math.hypot((x - 14) / 26, (y - 54) / 7)) + .12 * luz4(x, 40))];
const vesteOManto = (t, passo) => {
	const C = cam4(t);
	const c = corpo4(t);
	const q = quem4(t);
	const G = gola4(t, c);
	const T = pano4(t)[0];
	const { z } = gola(G);
	const { baixo, tronco, cabeca } = semBracos(c);
	const segura = t < 1.16;
	const atras = t >= 1.16 && t < VOLTA4;
	const cv = .75 * de(q.p.inc ?? 0, 6, 34) * (1 - cl(G.solto * 9));
	const Tc = cv > 0 ? T.map((s) => {
		const r = s.map((p) => [p[0], p[1]]);
		for (const j of [
			1,
			2,
			3
		]) for (const e of [0, 1]) r[j][e] = mix(s[j][e], mix(s[0][e], s[4][e], j / 4), .85 * de(q.p.inc ?? 0, 6, 16));
		r[0] = [mix(r[0][0], r[1][0], cv), mix(r[0][1], r[1][1], cv)];
		return r;
	}) : T;
	const ab = abasDoManto(Tc, z, {
		remendo: true,
		tudo: segura || atras
	});
	const hood = capuzCaido(c.pesc[0], c.pesc[1] + .3, c.HR, mix(0, .9, cl(q.r.yaw / 90)), .12 * Math.sin(t * 6), .75 * (q.p.inc ?? 0));
	const [, jD, wD] = c.bD;
	const lD = Math.hypot(wD[0] - jD[0], wD[1] - jD[1]);
	const mD = [wD[0] + (wD[0] - jD[0]) / lD * .03 * H4, wD[1] + (wD[1] - jD[1]) / lD * .03 * H4];
	const mg = T[Math.floor(19 / 2)];
	const bolsa = {
		fs: [chapa([
			[mg[0][0] - 4, mg[0][1] - .6],
			[mg[0][0] + 4, mg[0][1] - .6],
			[mg[2][0] + 3.6, mg[1][1] + 2],
			[mg[2][0], mg[2][1] + 1.6],
			[mg[2][0] - 3.6, mg[1][1] + 2]
		], 2)],
		k: .34,
		t: 4,
		mudo: true
	};
	const cd = cabecao(G, c.HR);
	const vestido = t >= VOLTA4;
	const E = bracoDe(c, 1, !vestido);
	const D = bracoDe(c, -1, !vestido);
	const r = .041 * H4;
	const L = MANGA * H4;
	const bal = .5 * Math.sin(t * 6.5);
	const vira = t < VOLTA4 ? 0 : 1;
	const dobra = (b, la) => {
		if (t < 1.4 || t > 1.8) return b;
		const [k0, k1] = [1, -1].map((s) => cotovelo(b[0], b[2], .168 * H4, .15 * H4, s * la));
		return [
			b[0],
			[mix(k0[0], k1[0], vira), mix(k0[1], k1[1], vira)],
			b[2]
		];
	};
	const mD4 = manga(daGola(c.pesc, dobra(c.bD, -1)), L - 1.3 * de(t, T4.foge, T4.parede), r, maoDe(c, -1), {
		peso: .04 * H4,
		bal,
		pulso: .0155 * H4
	});
	let bE = dobra(c.bE, 1);
	let pE = maoDe(c, 1);
	const vai = de(t, 4.3, PEGA4);
	if (vai > 0) {
		const [, a, b] = c.bD;
		const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
		const u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
		const p = [b[0] - u[0] * 1.5, b[1] - u[1] * 1.5];
		const alvo = agarra(p, u, H4).pulso;
		const m = [mix(c.bE[2][0], alvo[0], vai), mix(c.bE[2][1], alvo[1], vai) + 1.6 * Math.sin(Math.PI * vai)];
		const k0 = cotovelo(c.oE, m, .168 * H4, .15 * H4, -1);
		const s = mix(1, .45, de(t, PEGA4, 5));
		const k = [mix(mix(c.oE[0], m[0], .53), k0[0], s), mix(mix(c.oE[1], m[1], .53), k0[1], s)];
		bE = [
			c.oE,
			k,
			m
		];
		const ap = de(t, 4.5, 4.68);
		const q0 = [p[0] + m[0] - alvo[0], p[1] + m[1] - alvo[1]];
		pE = [agarra(q0, u, H4, mix(.55, 1, ap)).pele];
	}
	const mE4 = manga(daGola(c.pesc, bE), L, r, pE, {
		peso: .04 * H4,
		bal: -bal,
		pulso: .016 * H4,
		contorno: vai > 0 ? .0052 * H4 : 0
	});
	const vazias = mangasVazias(T, L, r);
	const atrasD = t > 2.52;
	const gente = segura ? [...bloco([
		...baixo,
		...tronco,
		...cabeca,
		...D,
		...t < .4 ? [] : E,
		...vazias,
		...ab.frente,
		bolsa,
		...t < .4 ? E : maoDe(c, 1),
		...maoDe(c, -1)
	], H4)] : atras ? [...bloco([
		bolsa,
		...vazias,
		...ab.frente
	], H4), ...bloco([
		...baixo,
		...tronco,
		...E,
		...D,
		...cabeca
	], H4)] : [...bloco([
		...ab.tras,
		hood.tras,
		...atrasD ? mD4 : [],
		...baixo,
		...q.r.yaw > 45 ? [ancas(c)] : tronco,
		...ab.frente,
		cd,
		...tronco.slice(0, 1),
		hood.frente,
		...cabeca,
		...atrasD ? [] : mD4,
		...mE4
	], H4, .0105, .0052)];
	const naMao = t >= T4.giz;
	const k = k4(t);
	const pt = caneta(G4.x, G4.y, G4.u, k);
	const pg = t >= T4.parede ? pt : [mD[0] + 1.9, mD[1] - 1.1];
	const gz = naMao ? giz([mD[0] + .3, mD[1] - .2], pg, .72) : giz([GIZ4[0] - .9, GIZ4[1]], [GIZ4[0] + .9, GIZ4[1] - .15], .72);
	const [gx, gy] = leva(C, [G4.x, G4.y]);
	const anda = t > 2.9 && t < 4.15 ? passo : t >= 4.6 ? 1e3 + passo : t < 2.9 ? -1 : -2;
	const sx = (c.pE[2][0] + c.pD[2][0]) / 2;
	const po = t > T4.parede ? [
		0,
		1,
		2,
		3,
		4
	].flatMap((n) => {
		const t0 = T4.parede + .15 + n * .5;
		return t > t0 ? poDeGiz(caneta(G4.x, G4.y, G4.u, k4(t0))[0], caneta(G4.x, G4.y, G4.u, k4(t0))[1], t - t0, {
			n: 9,
			w: .7,
			ate: () => GY4,
			sd: n * 7 + 3
		}) : [];
	}) : [];
	return { g: [
		{
			i: [],
			pix: camada("t5-4", anda, () => [cam(C, {
				i: fundo4(),
				ferve: 0
			}), {
				i: [],
				pix: naParede([TEXTO4$1], C, 0, (x, y) => 1.25 * luz4(x, y))
			}])
		},
		cam(C, {
			i: [
				{
					f: roda(sx + 5, 55.4, 11, 18, 1.5),
					k: .8,
					x: true
				},
				{
					f: roda(BANCO4[0] + 2, 53.4, 7.5, 16, 1.1),
					k: .8,
					x: true
				},
				...banco(...BANCO4, 12.4, 5.2)
			],
			ferve: 0
		}),
		{
			i: [],
			pix: voce(gx, gy, G4.u * C.z, k)
		},
		cam(C, {
			i: [...po, ...naMao ? [] : gz],
			ferve: 0
		}),
		cam(C, {
			i: gente,
			treme: .1
		}),
		...naMao ? [cam(C, {
			i: gz,
			ferve: 0
		})] : []
	] };
};
// src/ui/conto/tamanho2.ts
const T9 = {
	vira: .3,
	estende: 1.15,
	pega: 1.75,
	solta: 2.25,
	meio: 3,
	sobe: 3.4,
	veste: 3.72,
	capuz: 4.36,
	parede: 4.4
};
const GY$1 = 72;
const HA = 55;
const HB = 76;
const PANO$1 = .735 * HA;
const RC$1 = 4.5;
const V = {
	x: 84.5,
	y: 15.4,
	u: 4.4
};
const VOCE9 = grande5(2, V.x, V.y, V.u);
const caneta9 = (k) => ponta5(VOCE9, k);
const CAM = {
	z: .95,
	x: 60,
	y: 26
};
const vai = (a, b, u, alto = 0) => [mix(a[0], b[0], u), mix(a[1], b[1], u) - alto * Math.sin(Math.PI * u)];
const quemA = (t) => {
	const vira = .46 * de(t, T9.vira, .72) + .08 * cl((t - .6) / .35) + .46 * de(t, .88, 1.25);
	const yaw = mix(90, -86, vira);
	const livre = de(t, T9.solta, 2.75);
	const rec = de(t, 2.7, 4.2);
	const x = 68 + 1.5 * vira + 29 * rec;
	const f = rec * Math.PI * 3;
	const an = Math.sin(Math.PI * rec);
	let p = {
		le: [-5, -4],
		ld: [6, 3],
		be: [-10, -6],
		bd: [10, 6],
		inc: mix(3, -4, vira),
		cab: mix(-4, 4, vira)
	};
	p = {
		...p,
		le: [p.le[0] + 17 * Math.sin(f) * an, p.le[1] + 17 * Math.sin(f) * an + 14 * an * Math.max(0, Math.cos(f))],
		ld: [p.ld[0] - 17 * Math.sin(f) * an, p.ld[1] - 17 * Math.sin(f) * an + 14 * an * Math.max(0, -Math.cos(f))]
	};
	p.inc = p.inc + 7 * Math.sin(Math.PI * de(t, 2.25, 2.7)) - 3 * livre + .7 * Math.sin(t * 34) * de(t, 4.3, 4.6);
	let mD = vai([79, 11.5], [x + 2.4, 45.875], de(t, .18, .6));
	mD = vai(mD, [x - 13.8, 32.975], de(t, T9.estende, 1.6), 1);
	mD = vai(mD, [x - 11, 38.375], de(t, 1.95, 2.5));
	const frio = de(t, 3.1, 4.1);
	mD = vai(mD, [x - 3.6, 36.775], frio);
	let mE = [x - 3, 44.375];
	mE = vai(mE, [x - 2.6, 39.375], frio);
	const lado = yaw > 45 ? 1 : yaw < -45 ? -1 : 0;
	return {
		x,
		p,
		r: {
			...DA_MANTA,
			manta: false,
			listras: 0,
			cheio: .62,
			cotovelo: t > 2.6,
			rosto: lado,
			yaw,
			ombros: mix(1, .66, cl(Math.abs(yaw) / 90)),
			pegaE: [...mE, lado < 0 ? 1 : -1],
			pegaD: [...mD, lado > 0 ? -1 : 1],
			pasmo: .75 * de(t, 2.5, 2.7) * (1 - de(t, 3.3, 3.8))
		}
	};
};
const corpoA = guarda((t) => {
	const q = quemA(t);
	return pedacos(q.x, GY$1, HA, q.p, q.r);
});
const kB = (t) => .3 * de(t, T9.parede + .05, 5.05) + .14 * cl((t - 5.05) / .45);
const quemB = (t) => {
	const k = kB(t);
	const v = caneta9(k);
	const par = de(t, 4.02, T9.parede);
	const x = 34 + 3 * de(t, 1.2, 1.75) - 2.5 * de(t, 2.1, 2.6) + 20.5 * de(t, 3.75, T9.parede) + 2 * de(t, 4.9, 5.5);
	const pas = Math.sin(Math.PI * de(t, 3.75, T9.parede));
	let p = {
		le: [-4, -3],
		ld: [6, 3],
		be: [-6, 4],
		bd: [8, 10],
		inc: 5,
		cab: 12
	};
	p = mistura(p, {
		le: [-22, -26],
		ld: [22, 4],
		be: p.be,
		bd: p.bd,
		inc: 9,
		cab: 4
	}, pas);
	p.inc = mix(5, 12, de(t, 1.1, 1.7) * (1 - de(t, 2, 2.6))) - 3 * Math.sin(Math.PI * de(t, 3, 3.8)) + 12 * par;
	p.cab = 12 - 8 * de(t, 2.3, 2.7) - 5 * par + 2 * Math.sin(t * 1.4);
	let m = vai([x + 26, 28.1], [x + 11, 32.1], de(t, .05, .5));
	m = vai(m, [55.2, 32.775], de(t, 1.15, T9.pega), 1);
	m = vai(m, [x + 9.5, 26.6], de(t, 1.95, 2.45), 1);
	m = vai(m, [v[0] - 2.2, v[1] + 1.4], par * par, 2);
	return {
		x,
		p,
		r: {
			saia: .1,
			cabelo: "curto",
			barba: true,
			cheio: .36,
			rosto: 1,
			yaw: 90,
			ombros: .66,
			cabeca: .9,
			pegaE: [...m, -1],
			pegaD: [
				x + mix(7, -1, de(t, 3.7, 4.1)),
				40.1,
				1
			],
			pasmo: .8 * de(t, 3.2, 3.5)
		}
	};
};
const FINO = .86;
const corpoB = guarda((t) => {
	const q = quemB(t);
	return estica(pedacos(q.x, GY$1, HB, q.p, {
		...q.r,
		pegaE: [
			q.x + (q.r.pegaE[0] - q.x) / FINO,
			q.r.pegaE[1],
			q.r.pegaE[2]
		]
	}), q.x, FINO);
});
const botas = (c) => [c.pD, c.pE].map(([, j, b]) => {
	const r = .043 * HB * FINO;
	const at = (u, l) => {
		const d = [b[0] - j[0], b[1] - j[1]];
		const L = Math.hypot(d[0], d[1]);
		return [j[0] + d[0] * u - d[1] / L * l, j[1] + d[1] * u + d[0] / L * l];
	};
	return {
		fs: [tubo([
			[...at(.1, 0), r * 1.12],
			[...at(.4, 0), r],
			[...b, r * .8]
		])],
		k: .2,
		t: 0,
		dep: [{
			p: [
				at(.17, r * 1.1),
				at(.2, 0),
				at(.17, -3.091528)
			],
			c: true,
			e: .5,
			t: 2
		}, {
			p: [
				at(.3, r * .5),
				at(.5, r * .35),
				at(.8, r * .4)
			],
			fino: true,
			c: true,
			t: 1
		}]
	};
});
const desce9 = (t) => de(t, 2.26, 2.72);
const golaDe = (c, yaw, inc, k) => ({
	x: (c.oE[0] + c.oD[0]) / 2,
	y: (c.oE[1] + c.oD[1]) / 2 - .5,
	rx: .135 * HA * k,
	rz: .112 * HA * k,
	yaw,
	inc
});
const gola9 = (t, A, B) => {
	const qa = quemA(t);
	const dono = t < T9.meio;
	const g = dono ? golaDe(A, qa.r.yaw, qa.p.inc ?? 0, 1) : golaDe(B, 90, quemB(t).p.inc ?? 0, 1.04);
	const a = [(A.oE[0] + A.oD[0]) / 2, (A.oE[1] + A.oD[1]) / 2];
	const b = [(B.oE[0] + B.oD[0]) / 2, (B.oE[1] + B.oD[1]) / 2 - .4];
	const P = [
		[69.5, 38],
		[67, 33],
		[57, 19.5],
		[42, 18.5],
		[b[0] - 4, b[1] + 5],
		b
	];
	if (dono && t < 2.8) P[0] = [a[0], a[1] + 9.5];
	const u = cl((t - 2.6) / (T9.veste - .1 - 2.6)) * (P.length - 1);
	const i = Math.min(P.length - 2, Math.floor(u));
	const f = u - i;
	const q = (k) => P[cl(k, 0, P.length - 1)];
	const cr = (c) => {
		const [p0, p1, p2, p3] = [
			q(i - 1)[c],
			q(i)[c],
			q(i + 1)[c],
			q(i + 2)[c]
		];
		return .5 * (2 * p1 + (p2 - p0) * f + (2 * p0 - 5 * p1 + 4 * p2 - p3) * f * f + (3 * p1 - p0 - 3 * p2 + p3) * f * f * f);
	};
	if (dono) {
		const d = desce9(t);
		g.y += 9.5 * d;
		g.rx *= 1 + .12 * d;
		g.rz *= 1 + .35 * d;
	}
	return {
		...g,
		solto: de(t, 2.6, 2.84) * (1 - de(t, T9.sobe, T9.veste)),
		sx: cr(0),
		sy: cr(1),
		larg: 9.5 - 2.5 * Math.sin(Math.PI * de(t, 2.6, 3.8))
	};
};
const pano9 = simula({
	pecas: [{
		n: 19,
		L: Array(19).fill(PANO$1),
		barra: 2,
		roda: 1.42
	}],
	T: 5.6,
	antes: 1.2,
	ancora: (t) => em(t, () => {
		const u = Math.max(0, t);
		return [gola(gola9(u, corpoA(u), corpoB(u))).p];
	}),
	chao: () => 72.3,
	fora: (t) => em(t, () => {
		const u = Math.max(0, t);
		if (u > 2.68 && u < 3.55) return [];
		const [A, B] = [corpoA(u), corpoB(u)];
		return porFora(gola9(u, A, B), u < 3 ? A : B);
	}),
	trava: (t) => t > T9.solta && t < 4.3 ? .95 : .978,
	forma: (t) => .012 * de(t, 2.65, 2.9) + .033 * de(t, 3.48, 3.66) - .045 * de(t, 4.3, 4.7),
	sopra: (t, x, y) => 44 * Math.sin(t * 2.1 + x * .16 + y * .05)
});
const luz9 = (x, y) => cl(.82 - .62 * Math.hypot((x - 40) / 74, (y - 20) / 48)) * (y < 0 ? .85 : 1);
const TEXTO9 = pagina(1, -12, [
	50.8,
	77,
	76,
	73.5
], [
	6,
	11.7,
	19,
	24.7
], HA, {
	quantas: [
		4,
		6,
		6,
		5
	],
	pula: [[
		1,
		50.8,
		62.4
	]]
});
const fundo9 = () => [...pedra(-6, 126, -18, 66, 13, 23, luz9, desviaJuntas(TEXTO9)), ...lajes(-6, 126, 66, 80, 40, (x) => .3 * luz9(x, 40))];
const oMantoPassa = (t) => {
	const A = corpoA(t);
	const B = corpoB(t);
	const qa = quemA(t);
	const qb = quemB(t);
	const G = gola9(t, A, B);
	const T = pano9(t)[0];
	const { z } = gola(G);
	const solto = G.solto > .5;
	const noA = !solto && t < T9.meio;
	const noB = !solto && t >= T9.meio;
	const ab = abasDoManto(T, z, {
		remendo: true,
		tudo: solto
	});
	const bal = .6 * Math.sin(t * 5.5);
	const cd = cabecao(G, A.HR);
	const L = MANGA * HA;
	const r = .041 * HA;
	const sa = semBracos(A);
	const ea = bracoDe(A, 1, !noA);
	const da = bracoDe(A, -1, !noA);
	const yaw = qa.r.yaw;
	let ga;
	const d9 = desce9(t);
	if (noA && d9 > .02) {
		const cz = capuz(A.cab[0] + 7, A.cab[1] + 7.5 + 9.5 * d9, RC$1 * .85, {
			yaw,
			ang: A.ang + 50 + 40 * d9
		});
		const mg = (la) => {
			const [o, k, w] = la > 0 ? A.bE : A.bD;
			const [l1, l2] = [Math.hypot(k[0] - o[0], k[1] - o[1]), Math.hypot(w[0] - k[0], w[1] - k[1])];
			const s = .8 * d9 * (l1 + l2);
			const at = (q) => q < l1 ? [mix(o[0], k[0], q / l1), mix(o[1], k[1], q / l1)] : [mix(k[0], w[0], (q - l1) / l2), mix(k[1], w[1], (q - l1) / l2)];
			return manga([
				at(s),
				at(mix(s, l1 + l2, .5)),
				w
			], Math.min(L, (l1 + l2 - s) * .9), r * (1 + .15 * d9), maoDe(A, la), {
				peso: .04 * HA * (1 + d9),
				bal: bal * la,
				r0: 1.05,
				pulso: .0155 * HA
			});
		};
		ga = bloco([
			...ab.tras,
			...cz,
			...bracoDe(A, 1, true),
			...mg(1),
			...sa.baixo,
			...sa.tronco,
			...ab.frente,
			...sa.tronco.slice(0, 1),
			...sa.cabeca,
			...bracoDe(A, -1, true),
			...mg(-1)
		], HA, .0105, .0052);
	} else if (noA) {
		const cai = de(t, T9.solta - .28, T9.solta + .02);
		const cz = capuz(A.cab[0] + 7 * cai, A.cab[1] + 7.5 * cai, RC$1 * (1 - .15 * cai), {
			yaw,
			ang: A.ang + 50 * cai
		});
		const esc = yaw > 45;
		const mg = (la) => manga(daGola(A.pesc, la > 0 ? A.bE : A.bD), L, r, maoDe(A, la), {
			peso: .04 * HA,
			bal: bal * la,
			pulso: .0155 * HA
		});
		const [bra, outro] = [mg(-1), mg(1)];
		const fr = Math.abs(yaw) < 45;
		ga = bloco([
			...ab.tras,
			...esc ? bra : fr ? [] : outro,
			...sa.baixo,
			...fr ? sa.tronco : [ancas(A)],
			...ab.frente,
			cd,
			...cai > .35 ? [
				...cz,
				...sa.tronco.slice(0, 1),
				...sa.cabeca
			] : [
				...sa.tronco.slice(0, 1),
				...sa.cabeca,
				...cz
			],
			...esc ? outro : fr ? [...outro, ...bra] : bra
		], HA, .0105, .0052);
	} else ga = bloco([
		...qa.r.rosto === -1 ? ea : [],
		...sa.baixo,
		...sa.tronco,
		...sa.cabeca,
		...qa.r.rosto === -1 ? [] : ea,
		...da
	], HA);
	const sb = semBracos(B);
	const eb = bracoDe(B, 1, !noB);
	const db = bracoDe(B, -1, !noB);
	const bt = botas(B);
	let gb;
	if (noB) {
		const s = de(t, 4, T9.capuz);
		const cz = capuz(B.cab[0] - 6.5 * (1 - s), B.cab[1] + 8 * (1 - s) - 2.6 * Math.sin(Math.PI * s), RC$1 * mix(.85, 1.06, s), {
			yaw: 90,
			ang: B.ang - 55 * (1 - s)
		});
		const mb = (la) => manga(daGola(B.pesc, la > 0 ? B.bE : B.bD), L, r * 1.04, maoDe(B, la), {
			peso: .04 * HA,
			bal: bal * la,
			pulso: .0155 * HB
		});
		gb = bloco([
			...ab.tras,
			...mb(-1),
			...sb.baixo,
			ancas(B),
			...bt,
			...ab.frente,
			cd,
			...s < .5 ? [
				...cz,
				...sb.tronco.slice(0, 1),
				...sb.cabeca
			] : [
				...sb.tronco.slice(0, 1),
				...sb.cabeca,
				...cz
			],
			...mb(1)
		], HB, .0085, .004);
	} else gb = bloco([
		...db,
		...sb.baixo,
		...bt,
		...sb.tronco,
		...sb.cabeca,
		...eb
	], HB, .0085);
	const mg = T[9];
	const bolsa = {
		fs: [chapa([
			[mg[0][0] - 4.6, mg[0][1] - .8],
			[mg[0][0] + 4.6, mg[0][1] - .8],
			[mg[2][0] + 4.2, mg[1][1] + 2],
			[mg[2][0], mg[2][1] + 1.6],
			[mg[2][0] - 4.2, mg[1][1] + 2]
		], 2)],
		k: .42,
		t: 4,
		mudo: true,
		dep: [{
			p: [
				[mg[0][0] - 4.4, mg[0][1] + .4],
				[mg[2][0] - 3.7, mg[1][1] + 1.6],
				[mg[2][0], mg[2][1] + 1.2],
				[mg[2][0] + 3.7, mg[1][1] + 1.6],
				[mg[0][0] + 4.4, mg[0][1] + .4]
			],
			c: true,
			fino: true,
			t: 1
		}]
	};
	const pano = solto ? bloco([
		...mangasVazias(T, L, r),
		...ab.frente,
		bolsa
	], HA) : [];
	const mao = t < T9.pega ? qa.r.pegaD : qb.r.pegaE;
	const k = kB(t);
	const v = caneta9(k);
	const p0 = [mao[0] + (t < T9.pega && yaw < 0 ? -.4 : .4), mao[1] - .2];
	const vira = suave(cl((90 - yaw) / 176));
	const p1 = t >= T9.parede ? v : t < T9.pega ? [mao[0] + mix(2.2, -3.2, vira), mao[1] - 1.2] : [mao[0] + 2.4, mao[1] - 1.4];
	const po = [
		0,
		1,
		2
	].flatMap((n) => {
		const t0 = T9.parede + .12 + n * .32;
		const q = caneta9(kB(t0));
		return t > t0 ? poDeGiz(q[0], q[1], t - t0, {
			n: 9,
			w: .7,
			ate: () => GY$1,
			sd: n * 7 + 5
		}) : [];
	});
	const giz9 = giz(p0, p1, .85);
	const comA = t < T9.pega;
	return { g: [
		{
			i: [],
			pix: congela("t5-9", () => [cam(CAM, {
				i: fundo9(),
				ferve: 0
			}), {
				i: [],
				pix: naParede([TEXTO9], CAM, 0, (x, y) => 1.25 * luz9(x, y))
			}])
		},
		{
			i: [],
			pix: naParede([VOCE9], CAM, k, () => 1)
		},
		cam(CAM, {
			i: po,
			ferve: 0
		}),
		cam(CAM, {
			i: pano,
			treme: .1
		}),
		cam(CAM, {
			i: [...ga, ...comA && (t < .36 || t > .56) ? giz9 : []],
			treme: .1
		}),
		cam(CAM, {
			i: [...gb, ...comA ? [] : giz9],
			treme: .1
		})
	] };
};
// src/ui/conto/tamanho3.ts
const T14 = {
	entra: .7,
	para: 3.7,
	braco: 4.4,
	chega: 6.1,
	cala: 6.3,
	preto: 7
};
const X = 63;
const H5 = 100;
const RC = 7.3;
const vivo14 = (t) => 1 - de(t, T14.cala - .05, T14.cala + .2);
const LINHA14 = [.4, 8.7];
const VELHO14 = pedaco([pagina(4, -14, [103], [LINHA14[0]], 66, { ult: 1 }), pagina(4, -14, [52.5], [LINHA14[1]], 66, { ult: 2 })]);
const NOVA = aoLongo(umaFrase(PAREDE5[4][3], 72.4, LINHA14[1], 66, LETRAS[4]), -1.1, T14.cala);
const quando = (t) => Math.min(t, T14.cala);
const meneio = (t) => {
	const u = quando(t);
	return {
		dx: .5 * Math.sin(u * 1.5) * vivo14(t) + .05 * (ponta5(NOVA, u)[0] - 86),
		dy: .45 * Math.sin(u * 2.1) * vivo14(t)
	};
};
const gola14 = (t) => {
	const m = meneio(t);
	return {
		x: X + m.dx,
		y: 30.5 + m.dy,
		rx: 21,
		rz: 9,
		yaw: 180,
		inc: 1.2 * Math.sin(quando(t) * 1.5) * vivo14(t),
		falta: .9
	};
};
const pano14 = simula({
	pecas: [{
		n: 19,
		L: Array(19).fill(52),
		barra: 2,
		roda: 1.16
	}],
	T: 7.6,
	antes: 1,
	ancora: (t) => [gola(gola14(Math.max(0, t))).p],
	chao: () => 200,
	sopra: (t, x) => 50 * Math.sin(t * 1.9 + x * .12) * vivo14(t)
});
const mao = (p, ang, s, lado, ds) => {
	const a = ang * Math.PI / 180;
	const u = [Math.sin(a), -Math.cos(a)];
	const n = [-u[1] * lado, u[0] * lado];
	const at = (c, d) => [p[0] + (u[0] * c + n[0] * d) * s, p[1] + (u[1] * c + n[1] * d) * s];
	const fs = [tubo([
		[...at(-1.4, 0), 1.35 * s],
		[...at(0, .02), 1.55 * s],
		[...at(1.5, .05), 1.9 * s],
		[...at(2.8, .02), 1.8 * s]
	])];
	const dep = [];
	const L = [
		3.7,
		4.1,
		3.75,
		3
	];
	for (let k = 0; k < 4; k++) {
		const d = 1.5 - k;
		const v = ds[k];
		const l = mix(.7, L[k], v);
		const ab = (1.5 - k) * .5 * v;
		fs.push(tubo([
			[...at(3.1, d), .5 * s],
			[...at(3.1 + l * .55, d + ab * .6), .44 * s],
			[...at(3.1 + l, d + ab), .34 * s]
		]));
		if (k) {
			const w = Math.min(v, ds[k - 1]);
			dep.push({
				p: [
					at(2.5, d + .5),
					at(3.4, d + .5),
					at(3.7 + 2.1 * w, d + .5 + (1.5 - k + .5) * .5 * w * .6)
				],
				apaga: true,
				e: .3
			});
		}
		dep.push({
			p: [at(3.05, d - .25), at(3.12, d + .25)],
			apaga: true,
			fino: true
		});
	}
	const v = ds[4];
	fs.push(tubo([
		[...at(.3, 1.1), .78 * s],
		[...at(mix(1.9, 1.6, v), mix(1.75, 2.6, v)), .6 * s],
		[...at(mix(2.9, 3, v), mix(1.6, 3.7, v)), .46 * s]
	]));
	return {
		fs,
		dep
	};
};
const SOMBRA = (t) => {
	const e = de(t, T14.entra, T14.para);
	const s = mix(.62, 1, Math.pow(e, 1.3));
	const pas = Math.sin(Math.PI * cl((t - T14.entra) / (T14.para - T14.entra)));
	const x = mix(-24, 14.5, e) + .6 * Math.sin((t - T14.entra) * 6.6) * pas;
	const y = mix(27, 12.5, e) + .9 * Math.abs(Math.sin((t - T14.entra) * 3.3)) * pas + .25 * Math.sin(t * 1.7) * vivo14(t);
	const b = de(t, T14.braco, T14.chega);
	const om = [x + 13.2 * s, y + 18.5 * s];
	const h = de(t, T14.braco, 5.25) * .72 + de(t, 5.45, T14.chega) * .28;
	const m = [mix(x + 15, 36.4, h), mix(y + 48, 28.4, h) - 2 * Math.sin(Math.PI * h)];
	const c = [mix(x + 18, 29.5, h), mix(y + 33, 41, h)];
	return {
		cab: [x, y],
		r: 7.6 * s,
		om,
		m,
		c,
		b
	};
};
const formasDaSombra = (t) => {
	const q = SOMBRA(t);
	const [x, y] = q.cab;
	const s = q.r / 7.6;
	const at = (a, b) => [x + a * s, y + b * s];
	const cab = (d) => {
		return roda(x, y, 5.9 * s + d, 26, 7.7 * s + d).map(([a, b]) => [a - (b > y ? (a - x) * .13 * ((b - y) / q.r) : 0), b]);
	};
	const r = [cab, chapa([
		at(-3, 5),
		at(-3.4, 9.5),
		at(-9, 12.6),
		at(-14.6, 15),
		at(-17.4, 21),
		at(-18.4, 34),
		at(-19.5, 70),
		at(19, 70),
		at(18, 34),
		at(17, 21),
		at(14.4, 15),
		at(9, 12.6),
		at(3.4, 9.5),
		at(3, 5)
	], 2)];
	if (q.b > 0) {
		const a = Math.atan2(q.m[0] - q.c[0], -(q.m[1] - q.c[1]));
		const u = [Math.sin(a), -Math.cos(a)];
		const g = a + mix(0, .75, q.b);
		const v = [Math.sin(g), -Math.cos(g)];
		const n = [-v[1], v[0]];
		const M = (c, d, e) => [
			q.m[0] + v[0] * c + n[0] * d,
			q.m[1] + v[1] * c + n[1] * d,
			e
		];
		r.push(tubo([
			[
				q.om[0] - .9,
				q.om[1] + .6,
				3.5
			],
			[...q.c, 3.2],
			[
				q.m[0] - u[0] * 1.5,
				q.m[1] - u[1] * 1.5,
				1.8
			]
		]), tubo([
			[...q.m, 1.75],
			M(1.6, 0, 1.95),
			M(2.8, 0, 1.75)
		]));
		[
			[
				-1.35,
				2.6,
				-.5
			],
			[
				-.45,
				3.3,
				-.12
			],
			[
				.45,
				3.2,
				.3
			],
			[
				1.3,
				2.5,
				.75
			]
		].forEach(([d, l, k]) => r.push(tubo([
			M(2.6, d, .56),
			M(2.8 + l * .6, d + k * .5, .52),
			M(2.8 + l, d + k, .4)
		])));
		r.push(tubo([
			M(.3, -1.2, .7),
			M(1.6, -2.5, .56),
			M(2.7, -3.1, .42)
		]));
	}
	return r;
};
const luz14 = (x, y) => cl(1.06 - .8 * Math.hypot((x - 42) / 74, (y - 24) / 52));
const fundo14 = () => [...pedra(-8, 130, -20, 64, 17, 41, luz14, desviaJuntas(pedaco([VELHO14, NOVA])))];
const cam14 = (t) => {
	const u = cl(t / 7.5);
	return {
		z: mix(1, 1.13, mix(u, suave(u), .5)),
		x: mix(60, 58, u),
		y: mix(25, 24, u)
	};
};
const aSombra = (t, passo) => {
	const C = cam14(t);
	const u = quando(t);
	const G = gola14(t);
	const T = pano14(Math.min(t, T14.cala + .6))[0];
	const { z } = gola(G);
	const m = meneio(t);
	const pt = ponta5(NOVA, u);
	const w = [pt[0] - 2.6, pt[1] + 7.4];
	const L = 31.86;
	const oD = [G.x + 17.5, G.y + 3.4];
	const cD = cotovelo(oD, w, 16.5, 15.5, -1);
	const hD = mao(w, -6 + 3 * Math.sin(u * 11), 1.18, -1, [
		.42,
		.24,
		.12,
		.08,
		.1
	]);
	const brD = manga([
		[G.x + 7, G.y + 1.4],
		oD,
		cD,
		[w[0], w[1] + 1.2]
	], L, 5, [{
		fs: hD.fs,
		k: .86,
		dep: hD.dep
	}], {
		peso: 2.4,
		bal: .5 * Math.sin(u * 4),
		pulso: 1.8
	});
	const TD = [
		.35,
		1.35,
		2.35,
		3.35
	];
	const ds = TD.map((a) => {
		const v = cl((u - a) / .2);
		return v <= 0 ? 0 : 1 + .12 * Math.sin(v * Math.PI) - (1 - v) ** 2;
	});
	const toque = TD.reduce((a, b) => a + Math.max(0, Math.sin(Math.PI * cl((u - b + .06) / .36))), 0);
	const wE = [20.6 + m.dx, 40.8 + m.dy - 1.1 * toque];
	const oE = [G.x - 17.5, G.y + 3.4];
	const cE = cotovelo(oE, wE, 16.5, 14.5, 1);
	const hE = mao(wE, -30 + 3 * toque, 1.04, 1, [...ds, 0]);
	const brE = manga([
		[G.x - 7, G.y + 1.4],
		oE,
		cE,
		[wE[0] + .6, wE[1] + 1]
	], L, 5, [{
		fs: hE.fs,
		k: .86,
		dep: hE.dep
	}], {
		peso: 2.4,
		bal: .4 * Math.sin(u * 3),
		pulso: 1.7
	});
	const ab = abasDoManto(T, z);
	const cz = capuz(G.x + .4, 13.2 + m.dy * 1.2, RC, {
		yaw: 180,
		ang: 3 + 1.6 * Math.sin(u * .9) * vivo14(t),
		largo: 1.1
	});
	const corpo = bloco([
		...brE,
		...brD,
		...ab.frente,
		cabecao({
			...G,
			rx: 18.5
		}, RC),
		...cz
	], H5, .0075);
	const mei = T[9];
	const cost = Array.from({ length: 9 }, (_, k) => {
		const a = mei[Math.min(10, k)];
		const b = mei[Math.min(10, k + 1)];
		return {
			p: [[a[0] - .7, mix(a[1], b[1], .4)], [a[0] + .7, mix(a[1], b[1], .55)]],
			fino: true,
			t: 0
		};
	}).slice(1);
	const dele = [];
	for (const [d, k] of [
		[1.7, .18],
		[1, .22],
		[.2, .36]
	]) dele.push({
		f: chapa([
			[G.x - 6, 0],
			[G.x + 11, -5],
			[G.x + 21, 5],
			[G.x + 22, 17],
			[G.x + 35, 24],
			[G.x + 41, 38],
			[G.x + 43, 70],
			[G.x - 6, 70]
		], 2)(d),
		k,
		x: true
	});
	const F = t > T14.entra - .1 ? formasDaSombra(t) : [];
	const som = [
		[1.5, .16],
		[1.15, .2],
		[.8, .24],
		[.45, .32],
		[0, .92]
	].flatMap(([d, k]) => F.map((f) => ({
		f: f(d),
		k,
		x: true
	})));
	const po = [
		0,
		1,
		2,
		3,
		4,
		5,
		6,
		7
	].flatMap((n) => {
		const t0 = .2 + n * .8;
		const q = ponta5(NOVA, t0);
		return t > t0 ? poDeGiz(q[0], q[1], t - t0, {
			n: 6,
			w: .8,
			ate: () => 90,
			sd: n * 7 + 11,
			g: 22
		}) : [];
	});
	const ar = Array.from({ length: 26 }, (_, k) => {
		const s = 1.2 + 2 * hash(k, 5);
		const a = (hash(k, 3) * 130 + t * s) % 130 - 5;
		const b = (hash(k, 4) * 70 + t * .9 * hash(k, 6)) % 70 - 9;
		return {
			dot: [
				a + .8 * Math.sin(t * .8 + k),
				b,
				.13 + .14 * hash(k, 7)
			],
			t: luz14(a, b) > .6 ? 1 : 5
		};
	});
	return {
		g: [
			{
				i: [],
				pix: camada("t5-14", passo, () => [cam(C, {
					i: fundo14(),
					ferve: 0
				}), {
					i: [],
					pix: naParede([VELHO14], C, 0, (x, y) => 1.1 * luz14(x, y))
				}])
			},
			cam(C, {
				i: dele,
				ferve: 0
			}),
			{
				i: [],
				pix: naParede([NOVA], C, u, () => 1)
			},
			cam(C, {
				i: [
					...som,
					...po,
					...ar
				],
				ferve: 0
			}),
			cam(C, {
				i: [
					...corpo,
					...cost,
					...giz([w[0] + .7, w[1] - 4.2], pt, 1)
				],
				treme: .09,
				ferve: t > T14.cala ? 0 : 1
			})
		],
		escuro: de(t, T14.preto, 7.42)
	};
};
const COMPR = 33.81;
const RC2 = .082 * 46;
const MANGA2 = 11.04;
const RM = .041 * 46;
const poe = (C, x, y, g, s = 1) => ({
	...g,
	esc: [
		s * C.z,
		0,
		0
	],
	dx: 60 + (x - C.x) * C.z,
	dy: 25 + (y - C.y) * C.z
});
const OS_CINCO = [
	{
		h: 46,
		largo: 1,
		roupa: {},
		rx: 1,
		falta: .22
	},
	{
		h: 46,
		largo: 1,
		roupa: {
			...DA_MANTA,
			manta: false,
			listras: 0,
			cheio: .62
		},
		rx: 1,
		falta: .22
	},
	{
		h: 63.6,
		largo: .86,
		roupa: {
			saia: .1,
			cabelo: "curto",
			barba: true,
			cheio: .36,
			cabeca: .9
		},
		rx: 1.04,
		falta: .22,
		bota: true
	},
	{
		h: 32.5,
		largo: 1,
		roupa: {
			saia: .27,
			listras: 2,
			cabelo: "pano",
			cheio: .52,
			cabeca: 1.12
		},
		rx: .86,
		falta: .2,
		tamanco: true
	},
	{
		h: 47.5,
		largo: 1.36,
		roupa: {
			saia: .16,
			listras: 1,
			cabelo: "curto",
			barba: true,
			cheio: .7,
			cabeca: .92
		},
		rx: 1.42,
		falta: .62
	}
];
const DE_LADO = {
	rosto: 1,
	yaw: 90,
	ombros: .66
};
const calcado = (q, c) => {
	const h = q.h;
	if (q.bota) return [c.pD, c.pE].map(([, j, b]) => {
		const r = .043 * h * q.largo;
		const at = (u, l) => {
			const d = [b[0] - j[0], b[1] - j[1]];
			const L = Math.hypot(d[0], d[1]);
			return [j[0] + d[0] * u - d[1] / L * l, j[1] + d[1] * u + d[0] / L * l];
		};
		return {
			fs: [tubo([
				[...at(.1, 0), r * 1.12],
				[...at(.4, 0), r],
				[...b, r * .8]
			])],
			k: .2,
			t: 0,
			dep: [{
				p: [
					at(.17, r * 1.1),
					at(.2, 0),
					at(.17, -r * 1.1)
				],
				c: true,
				e: .42,
				t: 2
			}, {
				p: [
					at(.3, r * .5),
					at(.5, r * .35),
					at(.8, r * .4)
				],
				fino: true,
				c: true,
				t: 1
			}]
		};
	});
	if (q.tamanco) return [c.pD, c.pE].map(([, , b]) => {
		const l = c.pE[2][0] === b[0] ? 1 : 1;
		const at = (a, d) => [b[0] + l * a * h, b[1] + d * h];
		return {
			fs: [chapa([
				at(-.05, .005),
				at(.03, -.012),
				at(.115, .012),
				at(.13, .036),
				at(.105, .052),
				at(.05, .052),
				at(.045, .066),
				at(.012, .066),
				at(.005, .052),
				at(-.022, .052),
				at(-.026, .066),
				at(-.056, .066),
				at(-.062, .03)
			], 1)],
			k: .2,
			t: 1,
			dep: [{
				p: [
					at(.045, -.006),
					at(.03, .026),
					at(.045, .05)
				],
				c: true,
				fino: true,
				t: 2
			}, {
				p: [at(-.05, .05), at(.11, .05)],
				fino: true,
				t: 2
			}]
		};
	});
	return [];
};
const corpoDe = (q, x, y, p, r) => {
	const fx = (m) => m ? [x + (m[0] - x) / q.largo, ...m.slice(1)] : void 0;
	const c = pedacos(x, y, q.h, p, {
		...q.roupa,
		...r,
		pegaE: fx(r.pegaE),
		pegaD: fx(r.pegaD)
	});
	return q.largo === 1 ? c : estica(c, x, q.largo);
};
const golaEm = (q, c, yaw, inc) => ({
	x: (c.oE[0] + c.oD[0]) / 2,
	y: (c.oE[1] + c.oD[1]) / 2 - .4,
	rx: .135 * 46 * q.rx,
	rz: 5.152 * q.rx,
	yaw,
	inc,
	falta: q.falta,
	nuca: q.rx > 1.2 && yaw !== 180 ? .02 : void 0
});
const comNosBracos = (c, h, coisa, perto = 1) => [
	...bloco(c.ps.filter((q) => q.la !== perto), h),
	...coisa,
	...bloco(c.ps.filter((q) => q.la === perto), h)
];
const despido = (q, c) => bloco(q.bota || q.tamanco ? [
	...c.ps.slice(0, c.iPesc),
	...calcado(q, c),
	...c.ps.slice(c.iPesc)
] : c.ps, q.h);
const vestido = (q, c, T, G, o) => {
	const { z } = gola(G);
	const ab = abasDoManto(T, z, { remendo: true });
	const s = semBracos(c);
	const cp = o.cap ?? 1;
	const bal = .5 * Math.sin((o.t ?? 0) * 5.5);
	const cd = cabecao(G, c.HR);
	const mg = (la) => manga(daGola(c.pesc, la > 0 ? c.bE : c.bD), MANGA2, RM * (q.rx > 1.2 ? 1.12 : 1), maoDe(c, la), {
		peso: 1.84,
		bal: bal * la,
		pulso: .0155 * q.h * Math.sqrt(q.largo)
	});
	const lado = o.yaw > 0 ? 1 : -1;
	const cz = capuz(c.cab[0] - (o.yaw === 180 ? 0 : lado * 5.4 * (1 - cp)), c.cab[1] + 6.7 * (1 - cp) - 2.2 * Math.sin(Math.PI * cp), RC2 * mix(.85, 1.04, cp), {
		yaw: o.capYaw ?? o.yaw,
		ang: c.ang - (o.yaw === 180 ? 0 : lado * 55 * (1 - cp)),
		largo: o.yaw === 180 ? 1.05 : 1
	});
	const cab = [...s.tronco.slice(0, 1), ...s.cabeca];
	const alto = cp < .5 ? [...cz, ...cab] : [...cab, ...cz];
	const E = .0095 * Math.sqrt(46 / q.h);
	if (o.yaw === 180) return bloco([
		...calcadoAtras(q, c),
		...s.baixo,
		...calcado(q, c),
		...mg(1),
		...mg(-1),
		...ab.tras,
		...ab.frente,
		cd,
		...cp > .02 ? cz : [...cab, capuzCaido(c.pesc[0], c.pesc[1], c.HR, 0).tras]
	], q.h, E, .0048);
	return bloco([
		...ab.tras,
		...mg(-lado),
		...o.semPes ? [] : s.baixo,
		ancas(c),
		...o.semPes ? [] : calcado(q, c),
		...ab.frente,
		cd,
		...alto,
		...mg(lado)
	], q.h, E, .0048);
};
const calcadoAtras = (_q, _c) => [];
const POSES = [
	() => ({
		p: {
			le: [0, 0],
			ld: [0, 0],
			be: [0, 0],
			bd: [0, 0]
		},
		pontas: 0,
		y: 0
	}),
	(t) => ({
		p: {
			le: [-4 - 1.4 * Math.sin(t * 2.3), -3],
			ld: [7, 4 + 1.4 * Math.sin(t * 2.3)],
			be: [0, 0],
			bd: [0, 0],
			inc: 5 + 1.2 * Math.sin(t * 2.3),
			cab: -7
		},
		pontas: .75 + .25 * Math.sin(t * 2.3),
		y: 0
	}),
	(t) => ({
		p: {
			le: [16, -20],
			ld: [30, -10],
			be: [0, 0],
			bd: [0, 0],
			inc: 33 + 1.2 * Math.sin(t * 1.7),
			cab: -15
		},
		pontas: 0,
		y: 0
	}),
	(t) => ({
		p: {
			le: [-4, -3],
			ld: [6, 3],
			be: [0, 0],
			bd: [0, 0],
			inc: 3 + 1.4 * Math.sin(t * 3.1),
			cab: -9
		},
		pontas: 0,
		y: 0
	}),
	(t) => ({
		p: {
			le: [-9, -6],
			ld: [9, 5],
			be: [0, 0],
			bd: [0, 0],
			inc: 1 + .9 * Math.sin(t * 1.9),
			cab: -2
		},
		pontas: 0,
		y: 0
	})
];
const escrevente = (n, T = 8, chao = .3) => {
	const q = OS_CINCO[n];
	const sy = -.775 * q.h;
	const corpo = (t, mao, livre, troca = false) => {
		const s = POSES[n](t);
		const c0 = corpo0(t);
		const o = c0.oE;
		const l = Math.hypot(mao[0] - o[0], mao[1] - o[1]);
		const R = .31 * q.h;
		const m = l > R ? [o[0] + (mao[0] - o[0]) * R / l, o[1] + (mao[1] - o[1]) * R / l] : mao;
		if (troca) return corpoDe(q, 0, 0, s.p, {
			...DE_LADO,
			pontas: s.pontas,
			pegaD: [...m, -1],
			pegaE: livre ? [...livre, -1] : [
				c0.oE[0] + .03 * q.h,
				c0.oE[1] + .27 * q.h,
				-1
			]
		});
		return corpoDe(q, 0, 0, s.p, {
			...DE_LADO,
			pontas: s.pontas,
			pegaE: [...m, -1],
			pegaD: livre ? [...livre, 1] : [
				c0.oD[0] + .03 * q.h,
				c0.oD[1] + .27 * q.h,
				1
			]
		});
	};
	const corpo0 = guarda((t) => {
		const s = POSES[n](t);
		return corpoDe(q, 0, 0, s.p, {
			...DE_LADO,
			pontas: s.pontas,
			pegaE: [
				10,
				sy,
				-1
			],
			pegaD: [
				0,
				sy + .25 * q.h,
				1
			]
		});
	});
	const g = (t) => em(t, () => golaEm(q, corpo0(t), 90, POSES[n](t).p.inc ?? 0));
	const pano = simula({
		pecas: [{
			n: 19,
			L: Array(19).fill(COMPR),
			barra: 2,
			roda: 1.42
		}],
		T,
		antes: 1.4,
		ancora: (t) => [gola(g(Math.max(0, t))).p],
		chao: () => chao,
		fora: (t) => {
			const u = Math.max(0, t);
			return em(u, () => porFora(g(u), corpo0(u)));
		},
		sopra: (t, x, y) => 40 * Math.sin(t * 2.1 + x * .16 + y * .05)
	});
	return {
		corpo,
		gola: g,
		pano,
		desenha: (t, mao, o = {}) => vestido(q, corpo(t, mao, o.livre, o.troca), pano(t)[0], g(t), {
			yaw: 90,
			cap: o.cap ?? 1,
			t
		})
	};
};
const peneira = (g, falta) => {
	let D = null;
	const pix = (X, Y, Q) => {
		if (!D) {
			D = new Int8Array(Q.W * Q.H);
			pintaVivo(D, Q.W, Q.H, { g }, {
				bx: Q.bx,
				by: Q.by,
				sc: Q.sc,
				cheia: true
			}, 0, -9);
			for (let y = 0, k = 0; y < Q.H; y++) for (let x = 0; x < Q.W; x++, k++) if (D[k] !== -9 && falta((x - Q.bx) / Q.sc, (y - Q.by) / Q.sc, hash(x * 5 + 1, y * 3 + 9))) D[k] = -9;
		}
		return D[Y * Q.W + X];
	};
	pix.folha = (Q) => (pix(0, 0, Q), D);
	return pix;
};
const junta1 = (g, t, o) => {
	let D = null;
	return (X, Y, Q) => {
		if (!D) {
			const { W, H, sc } = Q;
			const F = new Int8Array(W * H);
			pintaVivo(F, W, H, { g }, {
				bx: Q.bx,
				by: Q.by,
				sc,
				cheia: true
			}, 0, -9);
			D = new Int8Array(W * H).fill(-9);
			const gr = Math.max(1, Math.round(sc * .11));
			for (let y = 0, k = 0; y < H; y++) for (let x = 0; x < W; x++, k++) {
				const v = F[k];
				if (v === -9) continue;
				const h = hash(x * 5 + 1, y * 3 + 9);
				const u = cl((o.pe - (y - Q.by) / sc) / o.alt);
				const s = t - o.t0 - o.dura * (.78 * u + .22 * h * h);
				if (s >= 0) {
					D[k] = v;
					continue;
				}
				const h2 = hash(x * 11 + 7, y * 17 + 3);
				if (v === -2 || s < -.62 || h2 > .035 / (gr * gr) + .012) continue;
				const c = -s;
				const px = Math.round(x + sc * (1.6 * (h - .5) * c * 3 + .4 * Math.sin(c * 7 + h * 9) * c));
				const py = Math.round(y - sc * (10 * c + 26 * c * c));
				for (let b = 0; b < gr; b++) for (let a = 0; a < gr; a++) if (px + a >= 0 && px + a < W && py + b >= 0 && py + b < H) D[(py + b) * W + px + a] = h < .4 ? 3 : 1;
			}
		}
		return D[Y * Q.W + X];
	};
};
const dentroDe = (p, q) => {
	let c = false;
	for (let i = 0, j = q.length - 1; i < q.length; j = i++) if (q[i][1] > p[1] !== q[j][1] > p[1] && p[0] < (q[j][0] - q[i][0]) * (p[1] - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]) c = !c;
	return c;
};
const pontinhos = (c, h, k = () => 1, brilho = 1, t = 0) => {
	const fs = c.ps.flatMap((q) => q.fs).map((f) => f(0)).filter((q) => q.length > 2);
	const inf = c.ps.flatMap((q) => q.fs).map((f) => f(-.006 * h)).filter((q) => q.length > 2);
	const passo = .031 * h;
	const o = [];
	const pts = [];
	fs.forEach((q, n) => {
		let resta = passo * .5;
		for (let i = 0; i < q.length; i++) {
			const a = q[i];
			const b = q[(i + 1) % q.length];
			const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
			let d = resta;
			while (d < l) {
				const p = [mix(a[0], b[0], d / l), mix(a[1], b[1], d / l)];
				d += passo;
				if (inf.some((w, m) => m !== n && dentroDe(p, w))) continue;
				if (pts.some((w) => Math.hypot(w[0] - p[0], w[1] - p[1]) < passo * .62)) continue;
				pts.push(p);
			}
			resta = d - l;
		}
	});
	pts.forEach((p, n) => {
		const v = k(p[0], p[1]);
		if (v <= hash(n, 3) * .8) return;
		const tr = .8 + .2 * Math.sin(t * 2.2 + n * 1.7);
		const r = h * .0088 * brilho * tr * (.75 + .5 * hash(n, 7)) * cl(v * 1.6, .4, 1);
		o.push({
			f: roda5(p[0], p[1], r * 2.3),
			k: .3 * brilho,
			t: 5,
			v: true
		}, {
			f: roda5(p[0], p[1], r),
			k: 1,
			t: 3
		});
	});
	return o;
};
const roda5 = (x, y, r) => Array.from({ length: 9 }, (_, i) => [x + Math.sin(i / 9 * Math.PI * 2) * r, y - Math.cos(i / 9 * Math.PI * 2) * r]);
const bancoComprido = (x0, x1, y, h) => {
	const o = [{
		f: [
			[x0 - 1, y + h - .6],
			[x1 + 3, y + h - .6],
			[x1 + 1, y + h + 1.6],
			[x0 - 2, y + h + 1.6]
		],
		k: .6,
		x: true
	}];
	const pe = (x) => {
		const f = [
			[x - 1.5, y + 1],
			[x + 1.5, y + 1],
			[x + 1.9, y + h],
			[x - 1.9, y + h]
		];
		return [
			{
				f,
				k: 0
			},
			{
				f,
				k: .34,
				t: 0
			},
			{
				p: [...f, f[0]],
				fino: true,
				t: 1
			}
		];
	};
	o.push(...pe(x0 + 4), ...pe((x0 + x1) / 2), ...pe(x1 - 4));
	const T = [
		[x0, y - 1.3],
		[x1, y - 1.3],
		[x1 + .8, y + .5],
		[x0 - .8, y + .5]
	];
	const F = [
		[x0 - .8, y + .5],
		[x1 + .8, y + .5],
		[x1 + .8, y + 2.2],
		[x0 - .8, y + 2.2]
	];
	o.push({
		f: F,
		k: 0
	}, {
		f: F,
		k: .38,
		t: 0
	}, {
		f: T,
		k: 0
	}, {
		f: T,
		k: .72,
		t: 1
	}, {
		p: [...T, T[0]],
		fino: true,
		t: 2
	}, {
		p: [F[3], F[2]],
		fino: true,
		t: 1
	});
	for (let k = 0; k < 7; k++) {
		const a = mix(x0 + 2, x1 - 12, hash(k, 3));
		const b = y - 1 + 1.2 * hash(k, 4);
		o.push({
			p: [[a, b], [a + 6 + 5 * hash(k, 6), b + .1]],
			apaga: true,
			fino: true
		});
	}
	return o;
};
const braseiro = (x, y, h, r) => {
	const o = [{
		f: Array.from({ length: 19 }, (_, i) => {
			const a = i / 18 * Math.PI * 2;
			return [x + Math.sin(a) * r * 1.25, y + h - Math.cos(a) * r * .2];
		}),
		k: .6,
		x: true
	}];
	for (const l of [
		-1,
		.12,
		1
	]) {
		const f = [
			[x + l * r * .5 - .45, y + r * .62],
			[x + l * r * .5 + .45, y + r * .62],
			[x + l * r * .92 + .36, y + h],
			[x + l * r * .92 - .36, y + h]
		];
		o.push({
			f,
			k: 0
		}, {
			f,
			k: .45,
			t: 0
		}, {
			p: [...f, f[0]],
			fino: true,
			t: 1
		});
	}
	const boca = Array.from({ length: 23 }, (_, i) => {
		const a = i / 22 * Math.PI * 2;
		return [x + Math.sin(a) * r, y - Math.cos(a) * r * .24];
	});
	const cuia = [...Array.from({ length: 12 }, (_, i) => {
		const a = Math.PI * (.5 + i / 11);
		return [x + Math.sin(a) * r, y + Math.max(0, -Math.cos(a)) * r * .72];
	})];
	o.push({
		f: cuia,
		k: 0
	}, {
		f: cuia,
		k: .42,
		t: 0
	}, {
		p: cuia,
		e: .42,
		t: 1
	}, {
		p: cuia.map(([a, b]) => [x + (a - x) * .8, y + (b - y) * .8]).slice(6, 11),
		c: true,
		fino: true,
		t: 1
	}, {
		f: boca,
		k: 0
	}, {
		p: boca,
		e: .5,
		t: 2
	});
	for (let k = 0; k < 9; k++) {
		const a = hash(k, 5) * 6.28;
		const d = .78 * Math.sqrt(hash(k, 6));
		const px = x + Math.cos(a) * d * r;
		const py = y + Math.sin(a) * d * r * .2 - .25;
		const w = .7 + .6 * hash(k, 7);
		const f = [
			[px - w, py + .3],
			[px - w * .4, py - w * .55],
			[px + w * .6, py - w * .45],
			[px + w, py + .35],
			[px, py + .6]
		];
		o.push({
			f,
			k: 0
		}, {
			f,
			k: .3,
			t: k % 3 ? 4 : 5
		}, {
			p: f.slice(0, 4),
			fino: true,
			t: 5
		});
	}
	return o;
};
const panoSolto = (T) => {
	const mg = T[9];
	const k = 46 / 55;
	const P = (a, b, n) => [mg[n][0] + a * k, mg[n][1] + b * k];
	const bolsa = {
		fs: [chapa([
			P(-4.6, -.8, 0),
			P(4.6, -.8, 0),
			[mg[2][0] + 4.2 * k, mg[1][1] + 2 * k],
			P(0, 1.6, 2),
			[mg[2][0] - 4.2 * k, mg[1][1] + 2 * k]
		], 2)],
		k: .42,
		t: 4,
		mudo: true,
		dep: [{
			p: [
				P(-4.4, .4, 0),
				[mg[2][0] - 3.7 * k, mg[1][1] + 1.6 * k],
				P(0, 1.2, 2),
				[mg[2][0] + 3.7 * k, mg[1][1] + 1.6 * k],
				P(4.4, .4, 0)
			],
			c: true,
			fino: true,
			t: 1
		}]
	};
	return bloco([
		...mangasVazias(T, MANGA2, RM),
		...abasDoManto(T, Array(19).fill(1), {
			remendo: true,
			tudo: true
		}).frente,
		bolsa
	], 46);
};
const passaOManto = (o) => {
	const meio = (o.sai[1] + o.veste[0]) / 2;
	const g = (t) => {
		const a = golaEm(o.qa, o.A(t), 90, o.ia(t));
		const b = golaEm(o.qb, o.B(t), o.yb, o.ib(t));
		const d = de(t, o.sai[0] - .12, o.sai[1]);
		const u = de(t, o.sai[0] + .02, o.veste[1]);
		const so = de(t, ...o.sai) * (1 - de(t, ...o.veste));
		return {
			...t < meio ? {
				...a,
				y: a.y + 5 * d,
				rx: a.rx * (1 + .1 * d),
				rz: a.rz * (1 + .3 * d)
			} : b,
			solto: so,
			sx: mix(a.x, b.x, u),
			sy: mix(a.y + 4, b.y, u) - o.alto * Math.sin(Math.PI * u),
			larg: 8 - 1.5 * Math.sin(Math.PI * u)
		};
	};
	return {
		gola: g,
		pano: simula({
			pecas: [{
				n: 19,
				L: Array(19).fill(COMPR),
				barra: 2,
				roda: 1.42
			}],
			T: o.T,
			antes: 1.2,
			ancora: (t) => em(t, () => [gola(g(Math.max(0, t))).p]),
			chao: o.chao,
			fora: (t) => em(t, () => {
				const u = Math.max(0, t);
				if (u > o.sai[0] && u < o.veste[1] - .05) return [];
				return porFora(g(u), u < meio ? o.A(u) : o.B(u));
			}),
			trava: (t) => t > o.sai[0] && t < o.veste[1] + .4 ? .95 : .978,
			forma: (t) => .02 * de(t, ...o.sai) * (1 - de(t, o.veste[1], o.veste[1] + .35)),
			sopra: (t, x, y) => 40 * Math.sin(t * 2.1 + x * .16 + y * .05)
		}),
		fase: (t) => g(t).solto > .5 ? 1 : t < meio ? 0 : 2
	};
};
const sentado = (n, x, tampo, chao, t, ma, u = 1) => {
	const q = OS_CINCO[n];
	const f = n * 1.9;
	const per = (d) => n === 2 ? [118 + d, 14 - d * 2] : n === 3 ? [84 + d, 6 + 9 * Math.sin(t * 2.7 + d)] : [92 + d, 2 + d];
	const p = {
		le: per(3),
		ld: per(-3),
		be: [0, 0],
		bd: [0, 0],
		inc: (n === 2 ? 14 : 8) + 1.3 * Math.sin(t * 1.3 + f),
		cab: 7 + 2.5 * Math.sin(t * .9 + f)
	};
	const dePe = {
		le: [-4, -3],
		ld: [5, 3],
		be: [0, 0],
		bd: [0, 0],
		inc: 4,
		cab: 4
	};
	const P = u >= 1 ? p : {
		le: [mix(dePe.le[0], p.le[0], u), mix(dePe.le[1], p.le[1], u)],
		ld: [mix(dePe.ld[0], p.ld[0], u), mix(dePe.ld[1], p.ld[1], u)],
		be: [0, 0],
		bd: [0, 0],
		inc: mix(4, p.inc, u) + 16 * Math.sin(Math.PI * u),
		cab: mix(4, p.cab, u)
	};
	const c0 = corpoDe(q, x, 0, P, {
		...DE_LADO,
		pegaE: [
			x + 6,
			-20,
			-1
		],
		pegaD: [
			x + 7,
			-20,
			-1
		]
	});
	const y = mix(chao, tampo - .045 * q.h - c0.pE[0][1], u);
	const o = c0.oE;
	const v = Math.hypot(ma[0] - o[0], ma[1] - o[1] - y) || 1;
	const R = .285 * q.h;
	const m = v > R ? [o[0] + (ma[0] - o[0]) * R / v, o[1] + y + (ma[1] - o[1] - y) * R / v] : ma;
	const e = .35 * Math.sin(t * 1.8 + f);
	return corpoDe(q, x, y, P, {
		...DE_LADO,
		pontas: n === 1 ? 1 : 0,
		serio: true,
		pegaE: [
			m[0],
			m[1] + e,
			-1
		],
		pegaD: [
			m[0] + 1.6,
			m[1] - 1.4 - e,
			-1
		]
	});
};
// src/ui/conto/tamanho4.ts
const Q2$2 = OS_CINCO[1];
const passada = (dist, h, dir, f = 0) => {
	const p = andando(Math.abs(dist) / (.36 * h) * (Math.PI / 2) + f, 1);
	return dir > 0 ? p : espelhada(p);
};
const espelhada = (p) => {
	const n = ([a, b]) => [-a, -b];
	return {
		le: n(p.ld),
		ld: n(p.le),
		be: n(p.bd),
		bd: n(p.be),
		inc: -(p.inc ?? 0),
		cab: -(p.cab ?? 0)
	};
};
const LUZ = {
	x: 14,
	y: 54.6,
	rx: 12.5,
	ry: 4.2,
	teto: -44,
	furo: -54,
	fx: 3.6,
	fy: 1.5
};
const coluna = (k, a = 1) => [
	1.12,
	.92,
	.66
].map((e, n) => ({
	f: [
		[LUZ.x - LUZ.fx * e, LUZ.furo],
		[LUZ.x + LUZ.fx * e, LUZ.furo],
		[LUZ.x + LUZ.rx * e, LUZ.y],
		...Array.from({ length: 9 }, (_, i) => {
			const g = i / 8 * Math.PI;
			return [LUZ.x + Math.cos(g) * LUZ.rx * e, LUZ.y + Math.sin(g) * LUZ.ry * e];
		}),
		[LUZ.x - LUZ.rx * e, LUZ.y]
	],
	k: .13 * k * a * (1 + .25 * n),
	t: n > 1 ? 5 : 4,
	v: true
}));
const poca = (k) => [
	[
		1.25,
		.2,
		4
	],
	[
		1.06,
		.42,
		5
	],
	[
		.92,
		.55,
		0
	],
	[
		.7,
		.45,
		2
	]
].map(([e, q, t]) => ({
	f: roda(LUZ.x, LUZ.y, LUZ.rx * e, 26, LUZ.ry * e),
	k: q * k,
	t,
	v: true
}));
const furo = (k) => {
	const b = Array.from({ length: 17 }, (_, i) => {
		const a = i / 17 * Math.PI * 2;
		const r = 1 + .16 * (hash(i, 4) - .5) * 2;
		return [LUZ.x + Math.sin(a) * LUZ.fx * r, LUZ.furo - Math.cos(a) * LUZ.fy * r];
	});
	const M = (e) => b.map(([x, y]) => [LUZ.x + (x - LUZ.x) * e, LUZ.furo + (y - LUZ.furo) * e]);
	return [
		{
			f: M(2.7),
			k: .16 * k,
			t: 4,
			v: true
		},
		{
			f: M(1.9),
			k: .3 * k,
			t: 5,
			v: true
		},
		{
			f: M(1.32),
			k: 0
		},
		{
			f: M(1.24),
			k: .5 * k,
			t: 5
		},
		{
			f: b,
			k: mix(.25, 1, k),
			t: 9
		}
	];
};
const ar = (t, n = 40) => Array.from({ length: n }, (_, k) => {
	const v = (hash(k, 3) + t * (.012 + .02 * hash(k, 5))) % 1;
	const y = mix(LUZ.furo, LUZ.y, v);
	const w = mix(LUZ.fx, LUZ.rx, v) * .95;
	return {
		dot: [
			LUZ.x + w * (2 * hash(k, 4) - 1) + .6 * Math.sin(t * .9 + k),
			y,
			.12 + .13 * hash(k, 7)
		],
		t: k % 3 ? 1 : 3
	};
});
const luzB = (f, k = 1) => (x, y) => {
	const d = Math.abs(x - LUZ.x);
	const perto = .62 * Math.exp(-((d / 17) ** 2)) * mix(.35, 1, cl((y + 44) / 90));
	const chao = .75 * cl(1 - Math.hypot((x - LUZ.x) / 46, (y - 46) / 34));
	return cl(f * (.86 - .62 * Math.hypot((x - 22) / 62, (y - 34) / 46)) + (1 - f) * Math.max(perto, chao) * k);
};
const luzTeto = (k) => (x, y) => .85 * k * cl(1 - Math.hypot((x - LUZ.x) / 26, (y - LUZ.furo) / 11)) ** 1.5;
const lugar = (f, k, x0, x1, T, alto = true) => {
	const L = luzB(f, k);
	return [
		...pedra(x0, x1, alto ? LUZ.teto : -14, 48, 10.4, 5, L, T ? desviaJuntas(T) : void 0),
		...alto ? lajes(x0, x1, LUZ.teto, -74, 40, luzTeto(k)) : [],
		...lajes(x0, x1, 48, 66, 40, (x, y) => k * cl(1.2 - .95 * Math.hypot((x - LUZ.x) / 26, (y - 54) / 7)) + .12 * L(x, 40))
	];
};
const T1 = {
	cai: .25,
	inteiro: 2.35,
	frio: 2.45,
	olha: 3.15,
	baixa: 4.45,
	ouve: 4.75
};
const oPoJunta = (t, passo) => {
	const u = suave(cl(t / 5.2));
	const z = mix(.56, 1.22, u);
	const C = {
		z,
		x: mix(22, 16, u),
		y: 60.2 - 33.75 / z
	};
	const frio = de(t, T1.frio, T1.frio + .5);
	const cima = de(t, T1.olha, T1.olha + .5) * (1 - de(t, T1.baixa, T1.baixa + .3));
	const ouve = de(t, T1.ouve, T1.ouve + .35);
	const x = LUZ.x;
	const tr = .22 * Math.sin(t * 40) * frio * (1 - .6 * cima);
	const sy = -.775 * Q2$2.h;
	const mE = [mix(-8.2, 5.2, frio) + tr, mix(-20.6, sy + 3.6, frio)];
	const mD = [mix(8.2, -5.4, frio) + tr, mix(-20.6, sy + 6.2, frio)];
	const c = corpoDe(Q2$2, 0, 0, {
		le: [-5, -3],
		ld: [5, 3],
		be: [0, 0],
		bd: [0, 0],
		inc: 1.2 * Math.sin(t * 1.4) + 3 * ouve,
		cab: 2 * ouve
	}, {
		rosto: 0,
		yaw: 52 * ouve,
		serio: true,
		sobe: 1 * cima - .25 * frio * (1 - cima) * (1 - ouve),
		pontas: cima,
		cotovelo: true,
		pegaE: [
			mE[0],
			mE[1] - 1.2 * cima,
			frio > .4 ? -1 : 1
		],
		pegaD: [
			mD[0],
			mD[1] - 1.2 * cima,
			frio > .4 ? 1 : -1
		],
		semPiscar: t < 2.6
	});
	const g = poe(C, x, 55, {
		i: despido(Q2$2, c),
		treme: .1
	});
	const pe = 25 + (55 - C.y) * C.z;
	const po = Array.from({ length: 90 }, (_, k) => {
		const s = t - (-.9 + 2.7 * hash(k, 31) ** 1.1);
		if (s < 0) return null;
		const y = LUZ.furo + 14 * s + 24 * s * s;
		if (y > 54) return null;
		const w = mix(2, 6.5, cl((y - LUZ.furo) / 100));
		return {
			dot: [
				LUZ.x + w * (2 * hash(k, 32) - 1) + .7 * Math.sin(s * 3 + k),
				y,
				.16 + .2 * hash(k, 33)
			],
			t: k % 4 ? 3 : 1
		};
	}).filter((q) => !!q);
	const L = .92 + .08 * Math.sin(t * 1.3);
	return {
		g: [
			{
				i: [],
				pix: camada("t5-1", passo, () => [cam(C, {
					i: [
						...lugar(0, 1, -60, 110, null),
						...poca(1),
						...furo(1)
					],
					ferve: 0
				})])
			},
			cam(C, {
				i: [
					...coluna(L),
					...t > T1.cai + .5 ? [{
						f: roda(x + 1.5, 55.5, 9 * de(t, .8, 1.6), 16, 1.6 * de(t, .8, 1.6)),
						k: .75,
						x: true
					}] : [],
					...ar(t, 46),
					...po
				],
				ferve: 0
			}),
			t < T1.inteiro + .1 ? {
				i: [],
				pix: junta1([g], t, {
					t0: T1.cai + .35,
					dura: T1.inteiro - T1.cai - .35,
					pe,
					alt: 46 * C.z
				})
			} : g
		],
		escuro: 1 - de(t, 0, .45)
	};
};
const G2 = {
	x: 8,
	y: 27.4,
	u: 7.6
};
const YS2 = [
	14.1,
	19.6,
	24.5
];
const VOCE2 = grande5(0, G2.x, G2.y, G2.u);
const F1 = PAREDE5[0];
const linha2 = (x, y, ws) => {
	let a = x;
	return pedaco(ws.map((w) => {
		const f = umaFrase(w, a, y, 46, LETRAS[0]);
		a = f.x1 + LETRAS[0].frase * LETRAS[0].u * 46;
		return f;
	}));
};
const TEXTO2 = pedaco([
	linha2(27, YS2[0], [
		F1[0].slice(1),
		F1[1],
		F1[2],
		F1[3],
		F1[0],
		F1[1]
	]),
	linha2(27, YS2[1], [
		F1[2],
		F1[3],
		F1[0],
		F1[1],
		F1[2],
		F1[3]
	]),
	linha2(27, YS2[2], [
		F1[0],
		F1[1],
		F1[2],
		F1[3],
		F1[0],
		F1[1]
	])
]);
const T2 = {
	para: 1.25,
	anda: 1.75
};
const x2 = (t) => -13 + 10 * de(t, -.6, T2.para) + 8.7 * (Math.max(0, t - T2.anda) ** 2 / (Math.max(0, t - T2.anda) + .45));
const luz2 = (x, y) => cl(.8 - .6 * Math.hypot((x + 8) / 70, (y - 32) / 46));
const segueAEscrita = (t, passo) => {
	const x = x2(t);
	const C = {
		z: mix(1.12, 1.22, de(t, .4, 3.4)),
		x: x + mix(15, 21, de(t, 1.2, 3.2)),
		y: mix(29.5, 31.5, de(t, .4, 3.4))
	};
	const parado = de(t, .5, T2.para) * (1 - de(t, T2.anda, T2.anda + .35));
	const p = mistura(passada(x + 40, 46, 1), {
		le: [-5, -3],
		ld: [7, 4],
		be: [0, 0],
		bd: [0, 0],
		inc: -4,
		cab: -10
	}, parado);
	const sy = 19.35;
	const le = de(t, T2.anda + .1, T2.anda + .7);
	const so = de(t, .7, 1.3);
	const quanto = Math.max(0, t - T2.anda);
	const ded = [x + 13, YS2[0] + 1.6 + .35 * Math.sin(quanto * 6)];
	const toca = de(t, .75, T2.para);
	const mE = [mix(mix(x + 3, x + 12.5, toca), ded[0], le), mix(mix(28.35, 22.35, toca), ded[1], le)];
	const c = corpoDe(Q2$2, x, 55, {
		...p,
		cab: (p.cab ?? 0) - 4 * le
	}, {
		...DE_LADO,
		serio: true,
		cotovelo: true,
		pegaE: [...mE, -1],
		pegaD: [
			x + mix(3.2, .6 - 2.6 * Math.sin((x + 40) / 5.3), so),
			sy + mix(8.4, 16.8, so),
			so < .5 ? -1 : 1
		]
	});
	return { g: [
		{
			i: [],
			pix: camada("t5-2", passo, () => [cam(C, {
				i: [...pedra(-60, 150, -14, 48, 10.4, 9, luz2, desviaJuntas(pedaco([TEXTO2, VOCE2]))), ...lajes(-60, 150, 48, 66, 20, (a, b) => .75 * cl(1 - Math.hypot((a + 40) / 34, (b - 55) / 9)) + .14 * luz2(a, 40))],
				ferve: 0
			}), {
				i: [],
				pix: naParede([VOCE2, TEXTO2], C, 2, (a, b) => .16 + 1.35 * luz2(a, b))
			}])
		},
		cam(C, {
			i: [{
				f: roda(x + 4, 55.4, 10, 16, 1.4),
				k: .75,
				x: true
			}],
			ferve: 0
		}),
		cam(C, {
			i: despido(Q2$2, c),
			treme: .1
		})
	] };
};
const T3 = {
	chega: .75,
	bate: [
		.42,
		1.02,
		1.58
	],
	assenta: 2.2,
	gizPara: 1.95,
	esq: 2.45,
	dir: 3.05,
	pano: 3.7,
	toque: [4.02, 4.38]
};
const B3 = [67, 41.5];
const TEXTO4 = pagina(0, -14, [
	48,
	46.5,
	47.5,
	48.6
], [
	9.2,
	14.1,
	19.6,
	24.5
], 46);
const gira = (i, cx, cy, ang) => {
	const a = ang * Math.PI / 180;
	const [c, s] = [Math.cos(a), Math.sin(a)];
	const r = (p) => [
		cx + (p[0] - cx) * c - (p[1] - cy) * s,
		cy + (p[0] - cx) * s + (p[1] - cy) * c,
		...p.slice(2)
	];
	return i.map((q) => "f" in q ? {
		...q,
		f: q.f.map(r)
	} : "p" in q ? {
		...q,
		p: q.p.map(r)
	} : "dot" in q ? {
		...q,
		dot: r(q.dot)
	} : q);
};
const panoDobrado = (x, y, af = 0) => {
	const o = [];
	const at = (a, b) => [x + a, y - b * (1 - .12 * af) - 0 * a];
	const massa = (ps, k, liso = 2) => {
		const f = chapa(ps, liso);
		o.push({
			f: f(.44),
			k: 0
		}, {
			f: f(.22),
			k: .95,
			t: 2
		}, {
			f: f(-.06),
			k: 0
		}, {
			f: f(-.06),
			k,
			t: 4
		});
	};
	massa([
		at(-5.6, -.1),
		at(-7.2, .7),
		at(-6.4, 1.9),
		at(-6.9, 2.9),
		at(-5.7, 3.8),
		at(-5.9, 4.6),
		at(-3.6, 5.5),
		at(-.6, 5 - .7 * af),
		at(2.6, 5.4 - .4 * af),
		at(5.2, 4.9),
		at(5.9, 3.7),
		at(5.6, 2.8),
		at(6.7, 1.8),
		at(6.3, .4),
		at(5.2, -.1)
	], .17);
	for (const p of [[
		at(-6.3, 1.9),
		at(-3, 1.55),
		at(1, 2.1),
		at(5.7, 1.6)
	], [
		at(-5.7, 3.7),
		at(-2.6, 3.3 - .3 * af),
		at(1.6, 3.7 - .3 * af),
		at(5.4, 3.2)
	]]) o.push({
		p,
		c: true,
		apaga: true,
		e: .55
	}, {
		p,
		c: true,
		e: .24,
		t: 2
	});
	for (const p of [
		[at(-5, 1), at(-2.6, .8)],
		[at(1.2, 1.2), at(4.8, .9)],
		[at(-4.6, 2.8), at(-1.4, 2.5)],
		[at(2.4, 2.9), at(4.4, 2.6)],
		[
			at(-4.2, 4.6),
			at(-1.8, 4.4 - .4 * af),
			at(.6, 4.3 - .5 * af)
		]
	]) o.push({
		p,
		c: true,
		fino: true,
		t: 5
	});
	massa([
		at(-1.6, 1.1),
		at(4.9, .8),
		at(4.4, -2.6),
		at(3.4, -5.6),
		at(.2, -5.1),
		at(-1.3, -2.2)
	], .2, 1);
	o.push({
		p: [
			at(-.2, -4),
			at(1.8, -4.4),
			at(3.6, -4.5)
		],
		c: true,
		fino: true,
		t: 0
	}, {
		p: [at(.6, .4), at(.9, -3.6)],
		fino: true,
		t: 5
	}, {
		p: [at(3.1, .3), at(2.9, -3.8)],
		fino: true,
		t: 5
	});
	for (let k = 0; k < 5; k++) o.push({
		p: [at(-.1 + k * .75, -4.5 - .1 * k), at(.25 + k * .75, -4.55 - .1 * k)],
		fino: true,
		t: 1
	});
	const r = [
		at(1.3, -.9),
		at(3, -.8),
		at(2.9, -2.6),
		at(1.2, -2.6)
	];
	o.push({
		f: r,
		k: .5,
		t: 5
	}, {
		p: [...r, r[0]],
		apaga: true,
		fino: true
	});
	for (let k = 0; k < 4; k++) for (const u of [.25, .75]) {
		const [a1, b1] = [r[k], r[(k + 1) % 4]];
		const c = [mix(a1[0], b1[0], u), mix(a1[1], b1[1], u)];
		const m = at(2.1, -1.7);
		o.push({
			p: [[mix(c[0], m[0], .25), mix(c[1], m[1], .25)], [mix(c[0], m[0], -.22), mix(c[1], m[1], -.22)]],
			fino: true,
			t: 2
		});
	}
	return o;
};
const luz3 = (x, y) => cl(.86 - .62 * Math.hypot((x - 22) / 62, (y - 34) / 46)) * (y < 6 ? .8 : 1);
const ninguem = (t, passo) => {
	const f = de(t, 2.9, 4.6);
	const C = {
		z: mix(1.02, 1.5, f),
		x: mix(57, 62.5, f),
		y: mix(24.5, 29.1, f)
	};
	const bt = T3.bate;
	let ang = 0;
	const am = [
		9.5,
		-6.5,
		4,
		-1.4
	];
	const cs = [
		-.18,
		...bt,
		T3.assenta
	];
	for (let k = 0; k < 4; k++) if (t >= cs[k] && t < cs[k + 1]) ang = am[k] * Math.sin(Math.PI * cl((t - cs[k]) / (cs[k + 1] - cs[k])));
	const piv = B3[0] + (ang > 0 ? 4.8 : -4.8);
	const toq = T3.toque.reduce((a, q) => a + Math.max(0, Math.sin(Math.PI * cl((t - q + .09) / .2))), 0);
	const bk = gira([...banco(B3[0], B3[1], 12.4, 5.2), ...panoDobrado(B3[0], B3[1] - .5, toq)], piv, B3[1] + 12.4, ang);
	const po = bt.flatMap((q, k) => poDeGiz(B3[0] + (k % 2 ? 4.8 : -4.8), 53.7, t - q, {
		n: 5,
		w: 1.2,
		ate: () => 55,
		sd: 9 + k
	}));
	const r = cl((t + .2) / (T3.gizPara + .2));
	const gx = mix(90, 59.5, 1 - (1 - r) ** 2) + (t > T3.gizPara ? .7 * Math.exp(-(t - T3.gizPara) * 7) * Math.abs(Math.sin((t - T3.gizPara) * 14)) : 0);
	const ga = (90 - gx) / .9 * 1;
	const gz = [...giz([gx - .9, 54.2 - .16 * Math.sin(ga)], [gx + .9, 54.2 + .16 * Math.sin(ga) - .15], .72)];
	const x = mix(34, 47, salta(t, -.9, T3.chega)) + 3.4 * de(t, 3.35, 3.75);
	const an = 1 - de(t, .35, T3.chega);
	const vai = Math.sin(Math.PI * de(t, 3.35, 3.75));
	const esq = de(t, T3.esq, T3.esq + .2) * (1 - de(t, T3.dir - .12, T3.dir + .12));
	const dir = de(t, T3.dir - .12, T3.dir + .12) * (1 - de(t, 3.42, 3.6));
	const curva = de(t, 3.45, 3.95);
	let p = mistura({
		le: [-5, -3],
		ld: [6, 3],
		be: [0, 0],
		bd: [0, 0],
		inc: -2.5 * Math.sin(Math.PI * de(t, .5, 1.1)),
		cab: 5 * de(t, .9, 1.3)
	}, passada(x + 40, 46, 1), Math.max(an, .8 * vai));
	p = mistura(p, {
		le: [-3, -12],
		ld: [18, 0],
		be: [0, 0],
		bd: [0, 0],
		inc: 24,
		cab: 10
	}, curva);
	const cai = de(t, .9, 1.5);
	const s2 = Math.sin(p.inc * Math.PI / 180) * 35.6;
	let mE = [mix(x + 13.4, x + 2.6, cai), mix(15.6, 36.35, cai)];
	mE = [mix(mE[0], 62.4, curva), mix(mE[1], B3[1] - 9.6 + 2.9 * toq, curva)];
	const susto = de(t, .7, .95) * (1 - de(t, 1.9, 2.3));
	const yaw = mix(mix(90, -78, esq), 90, dir * 0);
	const c = corpoDe(Q2$2, x, 55, {
		...p,
		cab: (p.cab ?? 0) - 6 * dir
	}, {
		rosto: 1,
		yaw,
		ombros: .66,
		serio: true,
		cotovelo: true,
		pasmo: .45 * susto,
		pegaE: [...mE, -1],
		pegaD: [
			x - 1.5 + s2 * .8,
			36.35 + 3 * curva,
			1
		],
		dedoE: curva > .4
	});
	return { g: [
		{
			i: [],
			pix: camada("t5-3", t > 2.85 && t < 4.7 ? passo : t < 3 ? -1 : -2, () => [cam(C, {
				i: [...pedra(-12, 134, -14, 48, 10.4, 5, luz3, desviaJuntas(TEXTO4)), ...lajes(-12, 134, 48, 66, 40, (a, b) => cl(1.2 - .95 * Math.hypot((a - 14) / 26, (b - 54) / 7)) + .12 * luz3(a, 40))],
				ferve: 0
			}), {
				i: [],
				pix: naParede([TEXTO4], C, 0, (a, b) => 1.25 * luz3(a, b))
			}])
		},
		cam(C, {
			i: [
				{
					f: roda(x + 4, 55.4, 10, 16, 1.4),
					k: .75,
					x: true
				},
				{
					f: roda(B3[0] + 2, 53.4, 7.5, 16, 1.1),
					k: .8,
					x: true
				},
				...po,
				...bk,
				...gz
			],
			ferve: 0
		}),
		cam(C, {
			i: despido(Q2$2, c),
			treme: .1
		})
	] };
};
const T5 = {
	solta: .3,
	sai: 3,
	po: 3.15,
	capuz: 3.72,
	posto: 4.2
};
const ESC2 = escrevente(1, 8);
const VOCE5 = grande5(1, 76.5, 13.6, 3.9);
const JA5 = umaFrase(PAREDE5[1][0].slice(1), 85.4, 14.6, 46, LETRAS[1]);
const NOVO5 = aoLongo(umaFrase(PAREDE5[1][1], JA5.x1 + 5.4, 14.6, 46, LETRAS[1]), -.4, 9);
const aPalavraSobe = (t, passo) => {
	const s = suave(cl((t - .45) / 2.35));
	const v = de(t, 3.05, 4.05);
	const C = {
		z: mix(mix(1.5, .98, s), 1, v),
		x: mix(mix(81, 26, s), 55, v),
		y: mix(mix(19.4, -30, s), 24, v)
	};
	const u = cl((t - T5.solta) / (T5.sai - T5.solta));
	const e = u * u * (2.1 - 1.1 * u);
	const w = [mix(76.5, LUZ.x, suave(cl(u * 1.25))) + 1.3 * Math.sin(u * 9) * (1 - u), mix(13.6, LUZ.furo, e)];
	const [bx, by] = leva(C, w);
	const b = t > T5.solta - .18 && t < T5.sai + .08 ? [{
		w: ["voce"],
		x: bx,
		y: by,
		tx: bx,
		ty: by + 5,
		s: mix(1.15, .42, u ** 2.2),
		k: cl((t - T5.solta + .18) / .22),
		livre: true,
		fio: [[bx, by + 2.5], [bx + .6 * Math.sin(t * 7), by + 4.5]]
	}] : [];
	const tapa = Math.sin(Math.PI * cl((t - 2.78) / .36));
	const k = cl(1 - .75 * tapa - .2 * de(t, 3, 3.1) * Math.exp(-(t - 3) * 2.2) * (.5 + .5 * Math.sin(t * 31)), .1, 1);
	const kk = Math.round(k * 6) / 6;
	const po = Array.from({ length: 70 }, (_, n) => {
		const q = t - T5.po - n * .02;
		if (q < 0) return null;
		const y = LUZ.furo + 26 * q + 60 * q * q;
		if (y > 55) return null;
		return {
			dot: [
				LUZ.x + (.4 + .02 * (y - LUZ.furo)) * (2 * hash(n, 3) - 1) + .4 * Math.sin(q * 5 + n),
				y,
				.18 + .16 * hash(n, 5)
			],
			t: n % 4 ? 3 : 1
		};
	}).filter((q) => !!q);
	const cp = de(t, T5.capuz + .12, T5.posto);
	const M = ponta5(NOVO5, t);
	const X5 = atras5(NOVO5, t) - 13.2;
	const vai = de(t, 3.3, T5.capuz + .1) * (1 - de(t, T5.posto + .02, 4.5));
	const mao = [M[0] - X5 - 2.2, M[1] - 55 + 1.4];
	const c0 = ESC2.corpo(t, mao, void 0, true);
	const livre = [mix(c0.oE[0] + 1.6, mix(c0.cab[0] - 4.5, c0.cab[0] + 3.2, cp), vai), mix(c0.oE[1] + 12.6, mix(c0.cab[1] + 5.5, c0.cab[1] - 3.2, cp), vai)];
	const chao = t < .6 || t > 2.9;
	return {
		b,
		g: [
			{
				i: [],
				pix: camada("t5-5", passo * 10 + kk * 6, () => [cam(C, {
					i: [
						...lugar(.75, kk, -40, 134, pedaco([
							TEXTO4,
							VOCE5,
							JA5,
							NOVO5
						])),
						...poca(kk),
						...furo(kk)
					],
					ferve: 0
				}), {
					i: [],
					pix: naParede([TEXTO4], C, 0, (a, q) => 1.1 * luzB(.75)(a, q))
				}])
			},
			{
				i: [],
				pix: naParede([VOCE5], C, 1, () => mix(1, .62, de(t, T5.solta - .1, T5.solta + .3)))
			},
			{
				i: [],
				pix: naParede([JA5, NOVO5], C, t, () => .8)
			},
			cam(C, {
				i: [
					...coluna(k),
					...ar(t, 40),
					...po,
					...chao ? [{
						f: roda(X5 + 5, 55.4, 11, 18, 1.5),
						k: .8,
						x: true
					}, ...banco(B3[0], B3[1], 12.4, 5.2)] : []
				],
				ferve: 0
			}),
			...C.y > -14 ? [poe(C, X5, 55, {
				i: ESC2.desenha(t, mao, {
					livre,
					cap: cp,
					troca: true
				}),
				treme: .1
			}), cam(C, {
				i: giz([M[0] - 1.8, M[1] + 1], M, .72),
				ferve: 0
			})] : []
		]
	};
};
// src/ui/conto/tamanho5.ts
const Q2$1 = OS_CINCO[1];
const Q3$1 = OS_CINCO[2];
const chao5 = (x0, x1, lx) => lajes(x0, x1, 48, 68, 40, (x, y) => cl(1.1 - .95 * Math.hypot((x - lx) / 30, (y - 55) / 9)));
const T6 = {
	para: 3.6,
	abre: 3.95,
	aberta: 4.6,
	puxa: 4.95,
	segue: 5.35
};
const X6 = 42;
const TEXTO6 = pagina(1, -40, [
	32.8,
	33.6,
	31.5,
	33
], [
	9.2,
	14.1,
	19.6,
	24.5
], 46, { ult: 0 });
const JA6 = umaFrase(PAREDE5[1][0], 47.6, 9.2, 46, LETRAS[1]);
const NOVA6 = aoLongo(umaFrase(PAREDE5[1][1], 48.8, 14.1, 46, LETRAS[1]), -.6, 8.4);
const luz6 = (x, y) => cl(.92 - .72 * Math.hypot((x - 2) / 72, (y - 26) / 50));
const corpo6a = (t, mao, livre, aberta) => corpoDe(Q2$1, 0, 0, {
	le: [-5, -3],
	ld: [5, 3],
	be: [0, 0],
	bd: [0, 0],
	inc: 1.6 + .8 * Math.sin(t * 2.1),
	cab: 1.5
}, {
	rosto: 2,
	yaw: 180,
	pontas: .75 + .25 * Math.sin(t * 2.3),
	aberta,
	pegaE: [...livre, 1],
	pegaD: [...mao, -1]
});
const corpo6 = (t, mao, livre) => {
	const a = corpo6a(t, mao, livre, true);
	const f = corpo6a(t, mao, livre, false).ps.filter((q) => q.la === -1);
	let k = 0;
	return {
		...a,
		ps: a.ps.map((q) => q.la === -1 ? f[k++] ?? q : q)
	};
};
const gola6 = (t) => em(t, () => ({
	...golaEm(Q2$1, corpo6(t, [8, -34], [-9, -20]), 180, 1.6 + .8 * Math.sin(t * 2.1)),
	falta: .9
}));
const pano6 = simula({
	pecas: [{
		n: 19,
		L: Array(19).fill(COMPR),
		barra: 2,
		roda: 1.3
	}],
	T: 7.6,
	antes: 1.2,
	ancora: (t) => [gola(gola6(Math.max(0, t))).p],
	chao: () => .3,
	sopra: (t, x, y) => 46 * Math.sin(t * 1.9 + x * .14 + y * .05)
});
const mantaDobrada = (x, y, h, bal) => {
	const o = [];
	const aba = (x0, x1, l, f0, k) => {
		const n = 8;
		const p = (u, v) => [x + (mix(x0, x1, u) + bal * v * v + .012 * v * Math.sin(u * 8 + f0)) * h, y + (.022 * Math.abs(u - .5) * 2 * (1 - v) + (l + .014 * Math.sin(u * 7 + f0)) * v) * h];
		const f = [...Array.from({ length: 9 }, (_, i) => p(i / n, 0)), ...Array.from({ length: 9 }, (_, i) => p(1 - i / n, 1))];
		const m = [x + (x0 + x1) / 2 * h, y + l / 2 * h];
		o.push({
			f: f.map(([a, b]) => [a + Math.sign(a - m[0]) * .012 * h, b + Math.sign(b - m[1]) * .012 * h]),
			k: 0
		}, {
			f,
			k,
			t: 2
		});
		for (const u of [
			.2,
			.42,
			.64,
			.86
		]) o.push({
			p: [
				.04,
				.35,
				.7,
				.98
			].map((v) => p(u, v)),
			apaga: true,
			e: .016 * h
		});
		for (let i = 0; i <= n; i++) {
			const a = p(i / n, 1);
			o.push({
				p: [a, [a[0] + .004 * h, a[1] + .026 * h]],
				fino: true,
				t: 1
			});
		}
	};
	aba(-.06, .12, .15, 2, .8);
	aba(-.1, .09, .215, 0, .97);
	return o;
};
const claro = (x) => x < 44 ? void 0 : x < 62 ? 1 : x < 76 ? 0 : x < 92 ? 5 : 4;
const PASSAM = [
	{
		t0: -.9,
		v: 25,
		y: 62.4,
		h: 48,
		r: ELE,
		q: "barriga"
	},
	{
		t0: .35,
		v: 24,
		y: 61.6,
		h: 45.5,
		r: DONA,
		q: "livro"
	},
	{
		t0: 1,
		v: 27,
		y: 63.4,
		h: 47.5,
		r: FILA$1[6],
		q: ""
	}
];
const fundo6 = umaVez(() => [...pedra(-50, 130, -14, 48, 10.4, 31, luz6, desviaJuntas(pedaco([
	TEXTO6,
	JA6,
	NOVA6
]))), ...chao5(-50, 130, -18)]);
const aManta = (t, passo) => {
	const u = de(t, 2.6, 5.2);
	const C = {
		z: mix(.98, 1.2, u),
		x: mix(45, 34, u),
		y: mix(28.4, 30.6, u)
	};
	const M = ponta5(NOVA6, t);
	const X = X6 + .42 * (atras5(NOVA6, t) - 55);
	const ab = de(t, T6.abre, T6.aberta);
	const tr = .18 * Math.sin(t * 37) * ab;
	const livre = [mix(-8.8, -15.4, ab) + tr, mix(-20.5, -24.6, ab) - .5 * de(t, T6.puxa, T6.puxa + .3) * (1 - de(t, 5.6, 6.6))];
	const mao = [M[0] - X - 1.6, M[1] - 55 + 1.8];
	const c = corpo6(t, mao, livre);
	const ele = poe(C, X, 55, {
		i: vestido(Q2$1, c, pano6(t)[0], gola6(t), {
			yaw: 180,
			t
		}),
		treme: .1
	});
	const g = [];
	for (const p of PASSAM) {
		const d = p.v * (t - p.t0);
		const x = -26 + d;
		if (x > 116 || x < -24) continue;
		const ps = passada(d, p.h, 1);
		const i = [{
			f: roda(x + 3, p.y + .3, .2 * p.h, 14, 1.3),
			k: .55,
			x: true
		}];
		if (p.q === "barriga") i.push(...comNosBracos(pedacos(x, p.y, p.h, ps, {
			...p.r,
			...DE_LADO,
			ri: .5,
			cotovelo: true,
			pegaE: [
				x + .12 * p.h,
				p.y - .405 * p.h,
				-1
			],
			pegaD: [
				x + .15 * p.h,
				p.y - .42 * p.h,
				-1
			]
		}), p.h, barriga(x + .045 * p.h, p.y, p.h * .82, -.13, 3 + 2 * Math.sin(d * .3))));
		else if (p.q === "livro") {
			const m = [x + .2 * p.h, p.y - .62 * p.h];
			i.push(...comNosBracos(pedacos(x, p.y, p.h, {
				...ps,
				cab: 12,
				inc: 4
			}, {
				...p.r,
				...DE_LADO,
				cotovelo: true,
				pegaE: [
					m[0] - .4,
					m[1] + 1.9,
					-1
				],
				pegaD: [
					m[0] + 1.4,
					m[1] + 2.1,
					-1
				]
			}), p.h, livroA(m[0] + .6, m[1] - .4, .085 * p.h, 1)));
		} else i.push(...figura(x, p.y, p.h, {
			...ps,
			cab: 3
		}, {
			...p.r,
			...DE_LADO
		}));
		const k = claro(x);
		g.push(cam(C, {
			i,
			treme: .12,
			...k === void 0 ? {} : { t: k }
		}));
	}
	const h = 44.5;
	const y = 61;
	const s0 = cl((t - 1.35) / (T6.para - 1.35));
	const s1 = Math.max(0, t - T6.segue);
	const x = mix(-30, 13.6, 1 - (1 - s0) ** 1.35) + 41 * (s1 * s1) / (s1 + .42);
	const anda = Math.max(1 - de(t, T6.para - .45, T6.para), de(t, T6.segue, T6.segue + .25));
	const puxa = de(t, T6.puxa, T6.puxa + .28);
	const ve = de(t, T6.para, T6.para + .3) * (1 - de(t, T6.segue, T6.segue + .3));
	let p = mistura({
		le: [-5, -3],
		ld: [6, 3],
		be: [0, 0],
		bd: [0, 0],
		inc: -1.5 * ve - 5 * puxa * (1 - de(t, T6.segue, T6.segue + .4)),
		cab: -7 * ve
	}, passada(x + 40, h, 1), anda);
	p = {
		...p,
		inc: p.inc ?? 0
	};
	const mz = [x + mix(.205, .105, puxa) * h, y - mix(.53, .575, puxa) * h];
	const r = {
		...DA_TRANCA,
		...DE_LADO,
		serio: true,
		cotovelo: true,
		pasmo: .25 * ve * (1 - puxa),
		pegaE: [
			mz[0] + 1,
			mz[1] + .2,
			-1
		],
		pegaD: [
			mz[0] + 3.2,
			mz[1] - .2,
			-1
		]
	};
	const ela = x > 112 ? [] : [{
		f: roda(x + 3, 61.3, .2 * h, 14, 1.3),
		k: .55,
		x: true
	}, ...comNosBracos(pedacos(x, y, h, p, r), h, mantaDobrada(mz[0], mz[1] - .4, h, -.02 * anda + .012 * Math.sin(t * 7) * anda))];
	const k = claro(x);
	const gela = cam(C, {
		i: ela,
		treme: .1,
		...k === void 0 ? {} : { t: k }
	});
	return { g: [
		{
			i: [],
			pix: camada("t5-6", passo < 32 ? -1 : passo > 62 ? -2 : passo, () => [cam(C, {
				i: fundo6(),
				ferve: 0
			}), {
				i: [],
				pix: naParede([TEXTO6, JA6], C, 0, (a, b) => .82 * luz6(a, b))
			}])
		},
		{
			i: [],
			pix: naParede([NOVA6], C, t, () => .86)
		},
		cam(C, {
			i: [{
				f: roda(X + 4, 55.6, 11, 18, 1.5),
				k: .7,
				x: true
			}],
			ferve: 0
		}),
		ele,
		cam(C, {
			i: giz([M[0] - 1.2, M[1] + 1.1], M, .72),
			ferve: 0
		}),
		...g.sort(() => 0),
		gela
	] };
};
const T7 = {
	b1: .2,
	b2: 1.1,
	voa: .98,
	po: 3.25,
	bota: 4,
	outra: 4.45
};
const TEXTO7 = pagina(1, 88, [
	124,
	121,
	123,
	122
], [
	9.2,
	14.1,
	19.6,
	24.5
], 46, { ult: 2 });
const VOCE7 = grande5(1, 76.5, 13.6, 3.9);
const NOVA7 = aoLongo(umaFrase(PAREDE5[1][3], 129.5, 14.1, 46, LETRAS[1]), -3, 6);
const NIVEL7 = pedaco([
	TEXTO4,
	VOCE7,
	TEXTO7,
	NOVA7
]);
const aLuzVazia = (t) => {
	const C = {
		z: .7,
		x: 71.5,
		y: 11.8
	};
	const b = [];
	let tapa = 0;
	for (const t0 of [T7.b1, T7.b2]) {
		const u = cl((t - t0) / T7.voa);
		if (t < t0 - .12 || u >= 1) continue;
		const w = [mix(142, LUZ.x, suave(cl(u * 1.3))), mix(4, -47, u * u * (2 - u)) - 6 * Math.sin(Math.PI * cl(u * 1.3))];
		const [bx, by] = leva(C, w);
		b.push({
			w: ["voce"],
			x: bx,
			y: by,
			tx: bx,
			ty: by + 4,
			s: mix(.85, .5, u ** 2),
			k: cl((t - t0 + .12) / .16),
			livre: true,
			fio: [[bx, by + 2], [bx + 1.2 * (1 - u), by + 3.6]]
		});
		tapa = Math.max(tapa, Math.sin(Math.PI * cl((u - .8) / .2)));
	}
	const k = 1 - .45 * tapa;
	const kk = Math.round(k * 6) / 6;
	const M = ponta5(NOVA7, t);
	const X = atras5(NOVA7, t) - 13.2;
	const po = Array.from({ length: 90 }, (_, n) => {
		const q = t - T7.po - 1.5 * hash(n, 21);
		if (q < 0) return null;
		const y = LUZ.furo + 24 * q + 80 * q * q;
		if (y > 54) return null;
		return {
			dot: [
				LUZ.x + 7 * (2 * hash(n, 22) - 1) * cl((y + 54) / 90, .2, 1),
				y,
				.2 + .2 * hash(n, 23)
			],
			t: n % 4 ? 3 : 1
		};
	}).filter((q) => !!q);
	const cai = (t0) => 9 * (1 - cl((t - t0 + .16) / .16)) ** 1;
	const c = corpoDe(Q3$1, 0, 0, {
		le: [-6 - 12 * (t < T7.outra ? 1 - de(t, T7.outra - .25, T7.outra) : 0), -4 - 30 * (1 - de(t, T7.outra - .25, T7.outra))],
		ld: [7, 3],
		be: [-6, 4],
		bd: [8, 10],
		inc: 2,
		cab: 0
	}, {
		...DE_LADO,
		semPiscar: true
	});
	const pe = 25 + (55 - C.y) * C.z;
	const bota = poe(C, LUZ.x, 55 - cai(T7.bota), {
		i: despido(Q3$1, c),
		treme: .1
	});
	return {
		b,
		g: [
			{
				i: [],
				pix: camada("t5-7", Math.round(kk * 6), () => [cam(C, {
					i: [...lugar(.42, kk, -30, 165, NIVEL7), ...poca(kk)],
					ferve: 0
				}), {
					i: [],
					pix: naParede([
						TEXTO4,
						VOCE7,
						TEXTO7
					], C, 2, (a, q) => .2 + 1 * luzB(.5)(a, q))
				}])
			},
			{
				i: [],
				pix: naParede([NOVA7], C, t, () => .5)
			},
			cam(C, {
				i: [
					...coluna(k),
					...ar(t, 40),
					...po,
					{
						f: roda(X + 5, 55.4, 11, 18, 1.5),
						k: .7,
						x: true
					}
				],
				ferve: 0
			}),
			...t > T7.bota - .16 ? [
				cam(C, {
					i: [{
						f: roda(LUZ.x + 2, 55.5, 7, 16, 1.3),
						k: .6,
						x: true
					}],
					ferve: 0
				}),
				{
					i: [],
					pix: junta1([bota], t, {
						t0: T7.bota - .8,
						dura: 3.7,
						pe,
						alt: Q3$1.h * C.z
					})
				},
				cam(C, {
					i: [...baque(LUZ.x + 5, 55, t - T7.bota, 1.7, .7), ...baque(LUZ.x - 3, 55, t - T7.outra, 1.7, .7)],
					ferve: 0
				})
			] : [],
			poe(C, X, 55, {
				i: ESC2.desenha(t + 1.2, [M[0] - X - 2.2, M[1] - 55 + 1.4]),
				treme: .1,
				t: 2
			})
		]
	};
};
const T8 = {
	passos: [
		.42,
		.9,
		1.38,
		1.86
	],
	sobe: 2.95,
	toque: [3.6, 3.95]
};
const X8 = 73;
const NOVA8 = aoLongo(umaFrase(PAREDE5[1][3], 82.4, 14.1, 46, LETRAS[1]), -2.2, T8.toque[1]);
const TEXTO8 = pagina(1, -40, [
	80,
	78.2,
	60,
	58
], [
	9.2,
	14.1,
	19.6,
	24.5
], 46, {
	ult: 2,
	quantas: [
		6,
		6,
		5,
		5
	]
});
const luz8 = (x, y) => cl(.88 - .62 * Math.hypot((x - 34) / 74, (y - 18) / 50));
const tocaLhe = (t, passo) => {
	const u = de(t, 2, 4.2);
	const C = {
		z: mix(.98, 1.16, u),
		x: mix(56, 66, u),
		y: mix(25.6, 21.8, u)
	};
	const M = ponta5(NOVA8, t);
	const X = X8 + .75 * (atras5(NOVA8, t) - NOVA8.x0) - 1;
	const sac = [0, 1].reduce((a, k) => a + Math.max(0, Math.sin(Math.PI * cl((t - T8.toque[k]) / .22))), 0);
	const cala = t > T8.toque[1] ? 1 : 0;
	const w = cl(t / 1.95);
	const alvo = X - 21.5;
	const x = mix(alvo - 62, alvo, 1 - (1 - w) ** 1.25) + .7 * Math.sin(t * 1.1) * de(t, 2.1, 2.6);
	const an = 1 - de(t, 1.62, 1.98);
	const d = 62 * (1 - (1 - w) ** 1.25);
	const olha = de(t, 1.7, 2.2);
	const muda = Math.sin(Math.PI * de(t, 2.35, 3));
	let p = mistura({
		le: [-4 - 5 * muda, -3],
		ld: [5, 3 + 6 * muda],
		be: [0, 0],
		bd: [0, 0],
		inc: 3 + 2.5 * muda,
		cab: 0
	}, {
		...passada(d - 62 + 0, Q3$1.h, 1),
		inc: 5
	}, an);
	const est = de(t, T8.sobe, 3.45) * (1 - .35 * de(t, 4.2, 4.7));
	p = {
		...p,
		inc: (p.inc ?? 0) + 7 * est,
		cab: (p.cab ?? 0) + 17 * olha - 3 * muda
	};
	const sy = 55 - .775 * Q3$1.h;
	const om = [X - 4.6, 19.6];
	const bate = T8.toque.reduce((a, q) => a + Math.max(0, Math.sin(Math.PI * cl((t - q + .11) / .22))), 0);
	const sw = Math.sin(d / (.36 * Q3$1.h) * (Math.PI / 2));
	const cE = [mix(x + 2 - 9 * sw * an, x + 4, olha * .4), sy + 25.5 + 1.5 * Math.abs(sw) * an];
	const mE = [mix(cE[0], om[0] - 3.4 + 1.9 * bate, est), mix(cE[1], om[1] - 4.6 + 2.6 * bate, est) - 5 * Math.sin(Math.PI * est) * (1 - est)];
	const c = corpoDe(Q3$1, x, 55, p, {
		...DE_LADO,
		cotovelo: true,
		pegaE: [...mE, est > .15 ? -1 : 1],
		pegaD: [
			x + 2 + 9 * sw * an - 2 * est,
			sy + 25.5,
			1
		],
		dedoE: est > .35,
		pasmo: 0
	});
	const po = T8.passos.flatMap((q, k) => baque(alvo - 62 * (1 - q / 1.95) ** 1.25 + 9, 55, t - q, 1.1, .35 * (k < 4 ? 1 : 0)));
	return { g: [
		{
			i: [],
			pix: camada("t5-8", t < 1.95 ? -1 : t > 4.25 ? -2 : passo, () => [cam(C, {
				i: [...pedra(-40, 140, -24.8, 48, 10.4, 33, luz8, desviaJuntas(pedaco([TEXTO8, NOVA8]))), ...chao5(-40, 140, -30)],
				ferve: 0
			}), {
				i: [],
				pix: naParede([TEXTO8], C, 0, (a, b) => 1.15 * luz8(a, b))
			}])
		},
		{
			i: [],
			pix: naParede([NOVA8], C, t, () => .95)
		},
		cam(C, {
			i: [
				{
					f: roda(X + 5, 55.4, 11, 18, 1.5),
					k: .75,
					x: true
				},
				{
					f: roda(x + 5, 55.5, 12, 18, 1.6),
					k: .75,
					x: true
				},
				...po
			],
			ferve: 0
		}),
		poe(C, X + .5 * sac, 55, {
			i: ESC2.desenha(cala ? Math.min(t, T8.toque[1] + .35) : t, [M[0] - X - 2.2, M[1] - 55 + 1.4]),
			treme: .1
		}),
		cam(C, {
			i: giz([M[0] - 1.8, M[1] + 1], M, .72),
			ferve: 0
		}),
		cam(C, {
			i: despido(Q3$1, c),
			treme: .1
		})
	] };
};
// src/ui/conto/tamanho6.ts
const [, Q2, Q3, Q4, Q5] = OS_CINCO;
const chao6 = (x0, x1, lx, k = 1) => lajes(x0, x1, 48, 68, 40, (x, y) => k * cl(.75 - .75 * Math.hypot((x - lx) / 60, (y - 55) / 12)));
const T10 = {
	abre: [.25, .62],
	ri: .85,
	salta: 1.12,
	pousa: 1.62,
	frio: 1.95,
	ponto: 2.35,
	palma: 2.95,
	olha: 3.4,
	anda: 3.8,
	senta: 4.6,
	sentou: 5
};
const BC = {
	x0: 88,
	x1: 158,
	y: 42.6,
	h: 12.4
};
const BR = {
	x: 173,
	y: 41.5,
	h: 13.5,
	r: 8
};
const LUG = [
	0,
	147,
	119,
	97
];
const X10 = 105;
const luz10 = (x, y) => cl(.62 - .5 * Math.hypot((x - 92) / 84, (y - 18) / 48));
const livre = (t, passo) => {
	const u = de(t, 2.2, 4.7);
	const C = {
		z: mix(1.09, 1, u),
		x: mix(112, 140, u),
		y: mix(27, 27.8, u)
	};
	const sy = 19.35;
	const abre = Math.max(0, Math.sin(Math.PI * cl((t - T10.abre[0]) / .3))) + Math.max(0, Math.sin(Math.PI * cl((t - T10.abre[1]) / .3)));
	const ri = de(t, T10.ri, T10.ri + .18) * (1 - de(t, 1.8, 2.1));
	const ag = Math.max(Math.sin(Math.PI * cl((t - T10.ri - .05) / .27)), .8 * Math.sin(Math.PI * cl((t - T10.pousa) / .26)));
	const ar = cl((t - T10.salta) / (T10.pousa - T10.salta));
	const pulo = 4 * ar * (1 - ar) * 5.6;
	const frio = de(t, T10.frio, T10.frio + .3) * (1 - de(t, T10.palma - .05, T10.palma + .3));
	const pal = de(t, T10.palma, T10.olha) * (1 - de(t, T10.anda - .15, T10.anda + .15));
	const vira = de(t, T10.palma - .1, T10.palma + .2);
	const volta = de(t, T10.anda - .1, T10.anda + .12);
	const an = de(t, T10.anda, T10.anda + .15) * (1 - de(t, T10.senta - .12, T10.senta + .05));
	const x = mix(X10, LUG[1], suave(cl((t - T10.anda) / (T10.senta - T10.anda))));
	const se = de(t, T10.senta, T10.sentou);
	const yaw = mix(mix(0, -82, vira), 90, volta);
	const lado = yaw < -45 ? -1 : yaw > 45 ? 1 : 0;
	const tr = .25 * Math.sin(t * 42) * frio;
	let c;
	if (volta > .5 && t > T10.senta) c = sentado(1, x, BC.y - 1.2, 55, t, [mix(x + 6, BR.x - 8, de(t, T10.sentou - .1, 5.35)), mix(31, BR.y - 6, de(t, T10.sentou - .1, 5.35))], se);
	else {
		let p = mistura({
			le: [-5, -3],
			ld: [6, 3],
			be: [0, 0],
			bd: [0, 0],
			inc: 1.5 * Math.sin(t * 1.5),
			cab: 6 * (1 - ri) * (1 - de(t, 1.7, 1.9))
		}, {
			le: [-26, 26],
			ld: [26, -26],
			be: [0, 0],
			bd: [0, 0],
			inc: 0,
			cab: 0
		}, .85 * ag);
		p = mistura(p, {
			le: [-20, 16],
			ld: [22, -10],
			be: [0, 0],
			bd: [0, 0],
			inc: 3,
			cab: -4
		}, Math.sin(Math.PI * ar) ** .6);
		p = mistura(p, passada(x - X10, 46, 1), an);
		p.cab = (p.cab ?? 0) + 7 * pal;
		const y0 = sy - pulo + 5 * ag;
		const alto = de(t, T10.salta - .06, T10.salta + .14) * (1 - de(t, T10.pousa - .02, T10.pousa + .25));
		const junto = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k)];
		let mD = junto([x + 9.4, y0 + 1.6], [x + 9.5, y0 - 12], alto);
		let mE = junto([x - 8.4, y0 + 15], [x - 9.5, y0 - 12], alto);
		mD = junto(mD, [x + 8.4, y0 + 14], de(t, T10.pousa + .05, T10.pousa + .3) * (1 - alto));
		mD = junto(mD, [x - 5.4 + tr, y0 + 6.2], frio);
		mE = junto(mE, [x + 5.2 + tr, y0 + 3.6], frio);
		const c1 = de(t, T10.palma, T10.palma + .25);
		mE = junto(mE, [x + 1.5, y0 + 15.5], c1);
		mD = junto(junto(mD, [x - 3, y0 + 12], c1), [x - 11.4, y0 - 2.6], pal);
		if (volta > 0) {
			mD = junto(mD, [x + 2 + 4 * Math.sin((x - X10) / 5), y0 + 16.5], volta);
			mE = junto(mE, [x - 4 * Math.sin((x - X10) / 5), y0 + 16.5], volta);
		}
		c = corpoDe(Q2, x, 55 - pulo, p, {
			rosto: lado,
			yaw,
			ombros: mix(1, .66, cl(Math.abs(yaw) / 90)),
			ri,
			sobe: -.5 * (1 - ri) * (1 - de(t, 1.8, 2)),
			olhar: t < T10.ri ? [.7, .5] : void 0,
			pasmo: .35 * pal,
			semPiscar: t < 1,
			cotovelo: lado === 0,
			aberta: abre > .45 && t < 1 || alto > .3 || pal > .3,
			pegaE: [
				mE[0],
				mE[1],
				lado === 0 ? frio > .4 ? -1 : 1 : lado > 0 ? 1 : 1
			],
			pegaD: [
				mD[0],
				mD[1],
				lado === 0 ? frio > .4 ? 1 : alto > .4 || t > T10.pousa ? -1 : -1 : lado < 0 ? 1 : 1
			]
		});
	}
	const vir = (Y) => {
		const a = cl((55 - Y) / 46);
		return cl((t - T10.ponto - .95 * a) / .55);
	};
	const pt = t > T10.ponto ? pontinhos(c, 46, (_, Y) => vir(Y), 1, t) : [];
	const corpoG = cam(C, {
		i: despido(Q2, c),
		treme: .1
	});
	const g = [{
		i: [],
		pix: camada("t5-10", t > 2.15 && t < 4.75 ? passo : t < 3 ? -1 : -2, () => [cam(C, {
			i: [...pedra(40, 230, -14, 48, 10.4, 51, luz10), ...chao6(40, 230, 90)],
			ferve: 0
		})])
	}, cam(C, {
		i: [
			...bancoComprido(BC.x0, BC.x1, BC.y, BC.h),
			...braseiro(BR.x, BR.y, BR.h, BR.r),
			...t < 3.8 ? [{
				f: roda(x + 3, 55.4, (10 - pulo * .5) * 1, 16, 1.4),
				k: .6 * (1 - vir(35)),
				x: true
			}] : [],
			...baque(x, 55, t - T10.pousa, 1.5, .6)
		],
		ferve: 0
	})];
	if (t <= T10.ponto) g.push(corpoG);
	else if (vir(8) < 1) g.push({
		i: [],
		pix: peneira([corpoG], (_, Y, h) => h < 1.02 * vir(C.y + (Y - 25) / C.z))
	});
	if (pt.length) {
		const m = c.bD[2];
		const cl0 = pal > .2 ? [{
			f: roda(m[0] - 1.6, m[1] - 2, 5.4 * pal, 14),
			k: .2 * pal,
			t: 5,
			v: true
		}, {
			f: roda(m[0] - 1.6, m[1] - 2, 2.7 * pal, 12),
			k: .28 * pal,
			t: 1,
			v: true
		}] : [];
		g.push(cam(C, {
			i: [...cl0, ...pt],
			ferve: 0
		}));
	}
	return { g };
};
const osDoBanco = (ns, t) => ns.flatMap((n) => pontinhos(sentado(n, LUG[n], BC.y - 1.2, 55, t, n === 2 ? [LUG[2] + 13, BC.y - 17] : [BR.x, BR.y - 6]), OS_CINCO[n].h, () => 1, 1, t));
const T11 = {
	chega: 1.35,
	salta: 1.68,
	cai: 2.08,
	puxa: [2.42, 2.66],
	cala: 2.7,
	da: 3.05,
	sai: [3.22, 3.5],
	veste: [3.7, 3.95],
	capuz: 4.15,
	anda: 4.1,
	banco: 4.72,
	cima: 4.98,
	risca: 5.12
};
const B11 = [66.5, 42.6];
const TEXTO11 = pagina(2, -60, [
	27.5,
	19,
	24,
	22
], [
	9.1,
	14.15,
	19.55,
	24.65
], 46, { ult: 1 });
const NOVA11 = aoLongo(umaFrase(PAREDE5[2][2], 40.5, 14.15, 46, LETRAS[2]), -1.6, T11.cala);
const VOCE11 = grande5(3, 78.6, 20.4, 2.1);
const kv11 = (t) => cl((t - T11.risca) / 2.3);
const luz11 = (x, y) => cl(.78 - .6 * Math.hypot((x - 20) / 78, (y - 24) / 50));
const x3 = (t) => Math.min(atras5(NOVA11, Math.min(t, T11.cala)) - 21.5, 60);
const alto11 = guarda((t) => {
	const s = de(t, T11.da + .05, 3.7);
	const x = x3(t) + 58 * Math.max(0, t - 3.95) ** 1.35;
	const an = de(t, 3.9, 4.15);
	const M = ponta5(NOVA11, Math.min(t, T11.cala));
	let p = mistura({
		le: [16, -20],
		ld: [30, -10],
		be: [0, 0],
		bd: [0, 0],
		inc: 33 + 1.2 * Math.sin(t * 1.7),
		cab: -15
	}, {
		le: [-4, -3],
		ld: [6, 3],
		be: [0, 0],
		bd: [0, 0],
		inc: 2,
		cab: 3
	}, s);
	p = mistura(p, passada(x - x3(t), Q3.h, 1), an);
	const sai = de(t, T11.cala + .08, T11.da);
	const rec = de(t, 3.2, 3.6);
	const w = [M[0] - 2.4, M[1] + 1.6];
	const m = [mix(mix(w[0], x - 9.5, sai), x + 1.5, rec), mix(mix(w[1], 33.5, sai), 31, rec)];
	return corpoDe(Q3, x, 55, p, {
		...DE_LADO,
		yaw: mix(90, -70, de(t, T11.cala, 2.98) * (1 - de(t, 3.75, 3.95))),
		pegaE: [...m, t > T11.cala + .2 ? 1 : -1],
		pegaD: [
			x + 13 - 12 * s,
			28,
			1
		]
	});
});
const inc3 = (t) => mix(33 + 1.2 * Math.sin(t * 1.7), 2, de(t, T11.da + .05, 3.7));
const pequena11 = guarda((t) => {
	const h = Q4.h;
	const ent = 1 - (1 - cl((t + .25) / (T11.chega + .25))) ** 1.3;
	const X = x3(T11.cala) - 14;
	let x = mix(-32, X, ent);
	const vai = suave(cl((t - T11.anda) / (T11.banco - T11.anda)));
	x = mix(x, B11[0], vai) + 1.6 * de(t, 2.2, 2.4) * (1 - de(t, 3.2, 3.5));
	const pj = cl((t - T11.salta) / (T11.cai - T11.salta));
	const sb = cl((t - T11.banco) / (T11.cima - T11.banco));
	const y = 55 - 4 * pj * (1 - pj) * 7.5 - (55 - B11[1]) * suave(sb) - 4 * sb * (1 - sb) * 5;
	const ag = Math.max(Math.sin(Math.PI * cl((t - T11.salta + .22) / .24)), .8 * Math.sin(Math.PI * cl((t - T11.cai) / .2)), Math.sin(Math.PI * cl((t - T11.banco + .16) / .2)));
	const an = Math.max(1 - de(t, T11.chega - .2, T11.chega), de(t, T11.anda, T11.anda + .12) * (1 - de(t, T11.banco - .1, T11.banco)));
	const olha = de(t, 1.2, 1.5) * (1 - de(t, 3.4, 3.7));
	const pu = T11.puxa.reduce((a, q) => a + Math.sin(Math.PI * cl((t - q) / .2)), 0);
	let p = mistura({
		le: [-4, -3],
		ld: [5, 3],
		be: [0, 0],
		bd: [0, 0],
		inc: 2 - 8 * pu,
		cab: -20 * olha - 5 * de(t, 5, 5.2)
	}, {
		le: [30, -42],
		ld: [44, -34],
		be: [0, 0],
		bd: [0, 0],
		inc: 14,
		cab: -20
	}, .7 * ag);
	p = mistura(p, {
		...passada(vai > 0 ? x - X : x + 60, h, 1),
		cab: vai > 0 ? 4 : -8
	}, an);
	const sy = y - .775 * h;
	const v = ponta5(VOCE11, kv11(t));
	let m = [x + 2.5, sy + 9];
	const j = (b, k) => {
		m = [mix(m[0], b[0], k), mix(m[1], b[1], k)];
	};
	j([x + 5.5, sy - 8.4], de(t, T11.salta - .1, T11.salta + .1) * (1 - de(t, T11.cai, T11.cai + .16)));
	j([x + 8.6 - 2.4 * pu, sy + 4.5 + 1.8 * pu], de(t, 2.2, 2.4) * (1 - de(t, 2.86, 2.95)));
	j([x3(t) - 11.4, 34.4], de(t, 2.86, T11.da));
	j([x + 4, sy + 8], de(t, 3.2, 3.5));
	j([v[0] - 1.9, v[1] + 1.2], de(t, T11.cima - .05, T11.risca));
	return corpoDe(Q4, x, y, p, {
		...DE_LADO,
		pasmo: .3 * olha,
		pegaE: [...m, -1],
		pegaD: [
			x + 1.4,
			sy + 9.6,
			1
		]
	});
});
const inc4 = () => 3;
const TROCA11 = passaOManto({
	qa: Q3,
	qb: Q4,
	A: alto11,
	B: pequena11,
	ia: inc3,
	ib: inc4,
	yb: 90,
	sai: T11.sai,
	veste: T11.veste,
	alto: 9,
	T: 6.1,
	chao: (t) => t > T11.banco + .12 ? mix(55.3, B11[1] + 5.5, de(t, T11.banco + .12, T11.cima + .1)) : 55.3
});
const trouxa = (x, y, s) => {
	const f = chapa([
		[x - 1.1 * s, y - .2 * s],
		[x - .75 * s, y - 1 * s],
		[x - .12 * s, y - 1.28 * s],
		[x + .55 * s, y - 1.1 * s],
		[x + 1.1 * s, y - .35 * s],
		[x + .75 * s, y],
		[x - .8 * s, y]
	], 2);
	const n = chapa([
		[x - .1 * s, y - 1.2 * s],
		[x - .75 * s, y - 1.85 * s],
		[x - .1 * s, y - 1.55 * s],
		[x + .45 * s, y - 1.95 * s],
		[x + .18 * s, y - 1.2 * s]
	], 1);
	return [
		{
			f: n(.35),
			k: 0
		},
		{
			f: n(0),
			k: .85,
			t: 2
		},
		{
			f: f(.4),
			k: 0
		},
		{
			f: f(.12),
			k: .96,
			t: 3
		},
		{
			f: f(-.2),
			k: 0
		},
		{
			f: f(-.2),
			k: .6,
			t: 1
		},
		{
			p: [
				[x - .1 * s, y - 1.15 * s],
				[x - .5 * s, y - .6 * s],
				[x - .6 * s, y - .15 * s]
			],
			c: true,
			apaga: true,
			fino: true
		},
		{
			p: [
				[x + .1 * s, y - 1.12 * s],
				[x + .35 * s, y - .6 * s],
				[x + .3 * s, y - .12 * s]
			],
			c: true,
			apaga: true,
			fino: true
		},
		{
			p: [[x + .2 * s, y - 1.1 * s], [x + .75 * s, y - .65 * s]],
			c: true,
			apaga: true,
			fino: true
		}
	];
};
const fundo11 = umaVez(() => [...pedra(-60, 160, -14, 48, 10.4, 61, luz11, desviaJuntas(pedaco([
	TEXTO11,
	NOVA11,
	VOCE11
]))), ...chao6(-60, 160, 10)]);
const sobraPano = (t, passo) => {
	const u = de(t, 4.1, 5.3);
	const C = {
		z: mix(1.02, 1.2, u),
		x: mix(mix(22, 27, cl(t / 3)), 70, u),
		y: mix(26, 31.4, u)
	};
	const c3 = alto11(t);
	const c4 = pequena11(t);
	const T = TROCA11.pano(t)[0];
	const G = TROCA11.gola(t);
	const f = TROCA11.fase(t);
	const M = ponta5(NOVA11, Math.min(t, T11.cala));
	const g = [];
	if (f === 0) {
		const y = mix(90, -70, de(t, T11.cala, 2.98));
		g.push(cam(C, {
			i: vestido(Q3, c3, T, G, {
				yaw: 90,
				t,
				cap: 1 - de(t, 3.1, 3.3),
				capYaw: y
			}),
			treme: .1
		}));
	} else {
		const vir = (Y) => cl((t - 3.95 - .5 * cl((55 - Y) / Q3.h)) / .4);
		if (c3.cab[0] < 150) {
			const G3 = cam(C, {
				i: despido(Q3, c3),
				treme: .1
			});
			if (t < 3.95) g.push(G3);
			else {
				if (vir(55 - Q3.h) < 1) g.push({
					i: [],
					pix: peneira([G3], (_, Y, h) => h < 1.02 * vir(C.y + (Y - 25) / C.z))
				});
				g.push(cam(C, {
					i: pontinhos(c3, Q3.h, (_, Y) => vir(Y), 1, t),
					ferve: 0
				}));
			}
		}
	}
	const ela = f === 2 ? cam(C, {
		i: vestido(Q4, c4, T, G, {
			yaw: 90,
			t,
			cap: de(t, T11.veste[1], T11.capuz),
			semPes: t > T11.cima + .12
		}),
		treme: .1
	}) : cam(C, {
		i: despido(Q4, c4),
		treme: .1
	});
	const lg = t < T11.da - .1 ? null : cl((t - T11.da + .1) / .26);
	const tx = lg === null ? c4.bD[2][0] + .4 : pequena11(T11.da - .1).bD[2][0] + .4;
	const ty = lg === null ? c4.bD[2][1] + 7.4 : mix(pequena11(T11.da - .1).bD[2][1] + 7.4, 55.8, lg * lg);
	const tr = cam(C, {
		i: trouxa(tx, ty, 3.9),
		ferve: 0
	});
	const comEla = t >= T11.da;
	const w4 = c4.bE[2];
	const w3 = c3.bE[2];
	const v = ponta5(VOCE11, kv11(t));
	const gz = !comEla ? t < T11.cala + .05 ? giz([M[0] - 1.8, M[1] + 1], M, .72) : giz([w3[0] - 1.2, w3[1] + 1], [w3[0] - 2.8, w3[1] + .4], .72) : t < T11.risca ? giz([w4[0] + .8, w4[1] - .6], [w4[0] + 2.2, w4[1] - 1.6], .72) : giz([v[0] - 1.6, v[1] + 1], v, .72);
	if (f === 1) g.push(ela, cam(C, {
		i: gz.splice(0),
		ferve: 0
	}), cam(C, {
		i: panoSolto(T),
		treme: .1
	}));
	else g.push(ela);
	const tm = [...Array.from({ length: 7 }, (_, k) => .02 + k * .19)].map((q, k) => baque(pequena11(q).pE[2][0] + (k % 2 ? 2 : 0), 55, t - q, .5, .35)).flat();
	return { g: [
		{
			i: [],
			pix: camada("t5-11", passo > 35 && passo < 50 ? -1 : passo > 63 ? -2 : passo, () => [cam(C, {
				i: fundo11(),
				ferve: 0
			}), {
				i: [],
				pix: naParede([TEXTO11], C, 0, (a, b) => .8 * luz11(a, b))
			}])
		},
		{
			i: [],
			pix: naParede([NOVA11], C, t, () => .78)
		},
		...t > T11.risca ? [{
			i: [],
			pix: naParede([VOCE11], C, kv11(t), () => .95)
		}] : [],
		cam(C, {
			i: [
				{
					f: roda(c3.pE[2][0] + 2, 55.4, 11, 18, 1.4),
					k: .6 * (1 - de(t, 3.9, 4.3)),
					x: true
				},
				{
					f: roda(c4.quad[0] + 2, 55.4, 7, 16, 1.1),
					k: .6,
					x: true
				},
				...banco(B11[0], B11[1] + .2, 12.2, 5.2),
				...tm
			],
			ferve: 0
		}),
		...t < T11.da - .1 ? [tr] : [],
		...g,
		...t >= T11.da - .1 ? [tr] : [],
		cam(C, {
			i: [...gz, ...baque(tx, 55, t - T11.da - .16, 1.6, .6)],
			ferve: 0
		})
	] };
};
const T12 = {
	toca: [.55, .8],
	cala: .8,
	da: 1.12,
	sai: [1.18, 1.42],
	veste: [1.58, 1.82],
	capuz: 2.02,
	parede: 2.1,
	abre: 2.55
};
const B12 = [34, 42.6];
const TEXTO12 = pagina(3, -60, [
	26.4,
	24.8,
	26,
	25.4,
	24.6,
	26.2
], [
	8.4,
	11.9,
	15.2,
	18.8,
	22.2,
	25.6
], 46, { ult: 1 });
const NOVA12 = aoLongo(umaFrase(PAREDE5[3][2], 29.6, 15.2, 46, LETRAS[3]), -2.6, T12.cala);
const VOCE12 = grande5(4, 60.2, 18.4, 3.3);
const kv12 = (t) => cl((t - T12.parede) / 2.9);
const luz12 = (x, y) => cl(.76 - .55 * Math.hypot((x - 14) / 82, (y - 24) / 50) + .2 * Math.exp(-(((x - 140) / 50) ** 2)));
const pequena12 = guarda((t) => {
	const h = Q4.h;
	const M = ponta5(NOVA12, Math.min(t, T12.cala));
	const sb = cl((t - 1.62) / .24);
	const vai = Math.max(0, t - 1.84);
	const x = B12[0] + 7 * suave(sb) + 58 * vai ** 1.2;
	const y = mix(B12[1], 55, sb * sb) - 4 * sb * (1 - sb) * 4;
	const an = de(t, 1.84, 1.94);
	const p = mistura({
		le: [-4, -3],
		ld: [5, 3],
		be: [0, 0],
		bd: [0, 0],
		inc: 3 + 1.4 * Math.sin(t * 3.1),
		cab: -6
	}, passada(x - B12[0], h, 1), an);
	const sy = y - .775 * h;
	const da = de(t, T12.cala + .05, T12.da);
	const lar = de(t, T12.da + .04, 1.4);
	const w = [M[0] - 1.8, M[1] + 1.3];
	const m = [mix(mix(w[0], x - 6.6, da), x + 3, lar), mix(mix(w[1], sy + 5.4, da), sy + 9, lar)];
	return corpoDe(Q4, x, y, p, {
		...DE_LADO,
		yaw: mix(90, -70, de(t, T12.cala, T12.cala + .2) * (1 - de(t, 1.6, 1.8))),
		pegaE: [...m, t > .98 ? 1 : -1],
		pegaD: [
			x + 1.4,
			sy + 9.6,
			1
		]
	});
});
const largo12 = guarda((t) => {
	const h = Q5.h;
	const X = B12[0] - 21;
	const ent = 1 - (1 - cl((t + .7) / 1.15)) ** 1.4;
	const x = mix(-46, X, ent) + 28.5 * de(t, 1.8, 2.25);
	const an = Math.max(1 - de(t, .3, .48), Math.sin(Math.PI * de(t, 1.8, 2.25)));
	let p = {
		le: [-9, -6],
		ld: [9, 5],
		be: [0, 0],
		bd: [0, 0],
		inc: 2,
		cab: 3
	};
	p = mistura(p, passada(x + 46, h, 1), an);
	const sy = 55 - .775 * h;
	const v = ponta5(VOCE12, kv12(t));
	const q4 = pequena12(Math.min(t, 1.5));
	const j = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k)];
	let m = [x + 4, sy + 16];
	const b1 = T12.toca.reduce((a, q) => a + Math.max(0, Math.sin(Math.PI * cl((t - q + .1) / .2))), 0);
	m = j(m, [q4.oE[0] - 5.4 + 1.7 * b1, q4.oE[1] + .6 + 1.6 * b1], de(t, .3, .5) * (1 - de(t, .88, 1)));
	m = j(m, [q4.bE[2][0] - 1.6, q4.bE[2][1] + .6], de(t, .88, T12.da));
	m = j(m, [x + 8, sy + 11], de(t, 1.2, 1.5));
	m = j(m, [v[0] - 2.4, v[1] + 1.6], de(t, 1.95, T12.parede));
	return corpoDe(Q5, x, 55, p, {
		...DE_LADO,
		pegaE: [...m, -1],
		pegaD: [
			x + 2,
			sy + 15,
			1
		],
		dedoE: t > .35 && t < .92
	});
});
const TROCA12 = passaOManto({
	qa: Q4,
	qb: Q5,
	A: pequena12,
	B: largo12,
	ia: () => 3,
	ib: () => 2,
	yb: 90,
	sai: T12.sai,
	veste: T12.veste,
	alto: 5,
	T: 4.6,
	chao: (t) => t < T12.sai[0] ? B12[1] + 5.5 : mix(B12[1] + 5.5, 55.3, de(t, T12.sai[0], T12.veste[0]))
});
const faltaPano = (t, passo) => {
	const u = de(t, T12.abre, 3.75);
	const C = {
		z: Math.exp(mix(Math.log(1.18), Math.log(.74), u)),
		x: mix(33, 106, u),
		y: mix(30.6, 15.2, u)
	};
	const c4 = pequena12(t);
	const c5 = largo12(t);
	const T = TROCA12.pano(t)[0];
	const G = TROCA12.gola(t);
	const f = TROCA12.fase(t);
	const M = ponta5(NOVA12, Math.min(t, T12.cala));
	const v = ponta5(VOCE12, kv12(t));
	const g = [];
	if (f === 0) g.push(cam(C, {
		i: vestido(Q4, c4, T, G, {
			yaw: 90,
			t,
			semPes: true,
			cap: 1 - de(t, 1.1, 1.25),
			capYaw: mix(90, -70, de(t, T12.cala, T12.cala + .2))
		}),
		treme: .1
	}));
	else if (c4.cab[0] < C.x + 66 / C.z && t < 2.75) {
		const vir = (Y) => cl((t - 1.86 - .3 * cl((55 - Y) / Q4.h)) / .3);
		const g4 = cam(C, {
			i: despido(Q4, c4),
			treme: .1
		});
		if (t < 1.86) g.push(g4);
		else {
			if (vir(55 - Q4.h) < 1) g.push({
				i: [],
				pix: peneira([g4], (_, Y, h) => h < 1.02 * vir(C.y + (Y - 25) / C.z))
			});
			g.push(cam(C, {
				i: pontinhos(c4, Q4.h, (_, Y) => vir(Y), 1, t),
				ferve: 0
			}));
		}
	}
	if (f === 1) g.push(cam(C, {
		i: panoSolto(T),
		treme: .1
	}));
	g.push(cam(C, {
		i: f === 2 ? vestido(Q5, c5, T, G, {
			yaw: 90,
			t,
			cap: de(t, T12.veste[1], T12.capuz)
		}) : despido(Q5, c5),
		treme: .1
	}));
	const w5 = c5.bE[2];
	const w4 = c4.bE[2];
	const gz = t < T12.cala + .05 ? giz([M[0] - 1.5, M[1] + 1], M, .66) : t < T12.da ? giz([w4[0] - 1, w4[1] + .3], [w4[0] - 2.5, w4[1] - .3], .72) : t < T12.parede ? giz([w5[0] + 1.1, w5[1] - .8], [w5[0] + 2.6, w5[1] - 1.8], .72) : giz([v[0] - 1.8, v[1] + 1.1], v, .8);
	return { g: [
		{
			i: [],
			pix: camada("t5-12", t < T12.abre ? -1 : t > 3.8 ? -2 : passo, () => [cam(C, {
				i: [...pedra(-60, 215, -30, 48, 10.4, 71, luz12, desviaJuntas(pedaco([
					TEXTO12,
					NOVA12,
					VOCE12
				]))), ...chao6(-60, 215, 40, .9)],
				ferve: 0
			}), {
				i: [],
				pix: naParede([TEXTO12], C, 0, (a, b) => 1.15 * luz12(a, b))
			}])
		},
		{
			i: [],
			pix: naParede([NOVA12], C, t, () => .85)
		},
		...t > T12.parede ? [{
			i: [],
			pix: naParede([VOCE12], C, kv12(t), () => 1)
		}] : [],
		cam(C, {
			i: [
				{
					f: roda(c5.quad[0] + 3, 55.5, 13, 18, 1.6),
					k: .65,
					x: true
				},
				...banco(B12[0], B12[1] + .2, 12.2, 5.2),
				...t > T12.abre - .1 ? [
					...bancoComprido(BC.x0, BC.x1, BC.y, BC.h),
					...braseiro(BR.x, BR.y, BR.h, BR.r),
					...osDoBanco([
						1,
						2,
						3
					], t)
				] : []
			],
			ferve: 0
		}),
		...g,
		cam(C, {
			i: gz,
			ferve: 0
		})
	] };
};
const T13 = {
	conta: [
		.25,
		.55,
		.85,
		1.15,
		1.45
	],
	fecha: 1.8,
	recua: 1.15,
	para: 5.3
};
const LP = 108;
const P13 = [
	0,
	1,
	2,
	3,
	4
].map((n) => {
	const x0 = -506 + n * LP;
	const G = grande5(n, x0, 24.5, 9.6);
	const L = LETRAS[n];
	const ys = n === 3 ? [
		8.4,
		11.9,
		15.2,
		18.8,
		22.2,
		25.6,
		29.4,
		32.8,
		36
	] : n === 4 ? [
		9.2,
		14.2,
		19.6,
		24.6,
		30,
		35
	] : [
		9.2,
		14.1,
		19.6,
		24.5,
		30,
		34.9
	];
	const xi = x0 + 9.6 * 1.65 * L.ax + 5;
	const xf = x0 + LP - 9.6 * 1.65 * LETRAS[Math.min(4, n + 1)].ax - 7;
	const F = PAREDE5[n];
	const ts = [G];
	let k = 0;
	ys.forEach((y, r) => {
		let x = xi;
		for (let c = 0; c < 20; c++) {
			const ws = r === 0 && c === 0 ? F[0].slice(1) : F[k % F.length];
			const f = umaFrase(ws, x, y, 46, L);
			if (f.x1 > xf) break;
			ts.push(f);
			x = f.x1 + L.frase * L.u * 46 * L.ax;
			k++;
		}
	});
	return pedaco(ts);
});
const X13 = 26;
const NOVA13 = aoLongo(umaFrase(PAREDE5[4][1], 39, 14.2, 46, LETRAS[4]), -1.5, 12);
const corpo13 = (t, w, l, ds) => corpoDe(Q5, 0, 0, {
	le: [-8, -5],
	ld: [8, 5],
	be: [0, 0],
	bd: [0, 0],
	inc: .9 * Math.sin(t * 1.7),
	cab: 1.2 * Math.sin(t * 1.1)
}, {
	rosto: 2,
	yaw: 180,
	pegaE: [...l, 1],
	pegaD: [...w, -1],
	maoE: mao([0, 0], -24, .62, 1, ds).fs.map((f) => (d) => f(d).map(([a, b]) => [(l[0] + a) / Q5.largo, l[1] - .6 + b]))
});
const gola13 = (t) => em(t, () => ({
	...golaEm(Q5, corpo13(t, [10, -38], [-13, -27], [
		0,
		0,
		0,
		0,
		0
	]), 180, .9 * Math.sin(t * 1.7)),
	falta: 1.1
}));
const pano13 = simula({
	pecas: [{
		n: 19,
		L: Array(19).fill(COMPR),
		barra: 2,
		roda: 1.24
	}],
	T: 6.1,
	antes: 1.2,
	ancora: (t) => [gola(gola13(Math.max(0, t))).p],
	chao: () => .3,
	sopra: (t, x, y) => 42 * Math.sin(t * 1.9 + x * .14 + y * .05)
});
const LX13 = -547;
const luz13 = (z) => (x, y) => cl(.7 - .55 * Math.hypot((x - 8) / 90, (y - 22) / 44)) * mix(.72, 1, z) + .42 * cl(1 - Math.abs(y - 20) / 40) * (.75 + .25 * Math.sin(x * .02 + 1)) * (1 - .35 * z) + .6 * Math.exp(-(((x - LX13) / 16) ** 2)) * cl((y + 90) / 130);
const aParedeInteira = (t, passo) => {
	const u = cl((t - T13.recua) / (T13.para - T13.recua));
	const e = suave(suave(u) * .6 + u * .4);
	const z = Math.exp(mix(Math.log(1.3), Math.log(.19), e));
	const dir = mix(82, 114, suave(e * 1.6));
	const C = {
		z,
		x: X13 - (dir - 60) / z,
		y: mix(30, 24, e)
	};
	const M = ponta5(NOVA13, t);
	const X = X13 + .3 * (atras5(NOVA13, t) - NOVA13.x0);
	const ciclo = t < 2.2 ? t : .05 + (t - 2.2) % 2.15;
	const fch = 1 - de(ciclo, T13.fecha, T13.fecha + .14);
	const ds = [...T13.conta].map((q) => cl((ciclo - q) / .13) * fch);
	const tq = T13.conta.reduce((a, q) => a + Math.max(0, Math.sin(Math.PI * cl((ciclo - q + .04) / .26))), 0);
	const w = [M[0] - X - 1.7, M[1] - 55 + 1.9];
	const l = [-14.4, -26.4 - .7 * tq];
	const L = luz13(1 - e);
	const longe = z < .1;
	const ele = longe ? [] : [poe(C, X, 55, {
		i: vestido(Q5, corpo13(t, w, l, ds), pano13(t)[0], gola13(t), {
			yaw: 180,
			t
		}),
		treme: .1
	})];
	const po = longe ? [
		{
			f: chapa([
				[X - 7, 55],
				[X - 8, 25],
				[X - 3.6, 15],
				[X, 10],
				[X + 3.6, 15],
				[X + 8, 25],
				[X + 7, 55]
			], 2)(1.2),
			k: 1,
			t: 2
		},
		{
			f: chapa([
				[X - 7, 55],
				[X - 8, 25],
				[X - 3.6, 15],
				[X, 10],
				[X + 3.6, 15],
				[X + 8, 25],
				[X + 7, 55]
			], 2)(0),
			k: 0
		},
		{
			f: chapa([
				[X - 7, 55],
				[X - 8, 25],
				[X - 3.6, 15],
				[X, 10],
				[X + 3.6, 15],
				[X + 8, 25],
				[X + 7, 55]
			], 2)(0),
			k: .2,
			t: 4
		},
		{
			f: roda(M[0] - 1, M[1] + 2, 2.2),
			k: 1,
			t: 3
		}
	] : [];
	const x0 = C.x - 64 / z;
	const x1 = Math.min(140, C.x + 64 / z);
	const colu = x0 < -527 ? [
		...[
			1.2,
			.9,
			.6
		].map((q) => ({
			f: [
				[LX13 - 3 * q, -160],
				[LX13 + 3 * q, -160],
				[LX13 + 13 * q, 55],
				[LX13 - 13 * q, 55]
			],
			k: .22,
			t: 5,
			v: true
		})),
		{
			f: roda(LX13, 54.6, 15, 22, 5),
			k: .9,
			t: 1,
			v: true
		},
		{
			f: roda(LX13, 54.6, 11, 22, 3.6),
			k: 1,
			t: 9
		}
	] : [];
	return { g: [
		{
			i: [],
			pix: camada("t5-13", t < T13.recua ? -1 : passo, () => [cam(C, {
				i: [...pedra(Math.max(-640, x0 - 30), x1, z < .5 ? -76 : -24.8, 48, 10.4, 81, L, z > .5 ? desviaJuntas(pedaco([...P13.slice(3), NOVA13])) : void 0), ...z > .42 ? chao6(Math.max(-140, x0), x1, 10) : [{
					f: [
						[x0, 48],
						[x1, 48],
						[x1, 70],
						[x0, 70]
					],
					k: 0
				}, ...[
					.22,
					.14,
					.08
				].map((k, n) => ({
					f: [
						[x0, 48 + n * 4],
						[x1, 48 + n * 4],
						[x1, 53 + n * 4],
						[x0, 53 + n * 4]
					],
					k,
					t: 4
				}))]],
				ferve: 0
			}), {
				i: [],
				pix: naParede(P13, C, 2, (a, b) => .25 + 1.05 * L(a, b))
			}])
		},
		{
			i: [],
			pix: naParede([NOVA13], C, t, () => 1)
		},
		cam(C, {
			i: [...colu, ...longe ? [] : [{
				f: roda(X + 4, 55.6, 14, 18, 1.7),
				k: .65,
				x: true
			}]],
			ferve: 0
		}),
		...ele,
		cam(C, {
			i: longe ? po : giz([M[0] - 1.4, M[1] + 1.3], M, .8),
			ferve: 0
		})
	] };
};
// src/ui/conto/tamanho7.ts
const T0 = {
	riscos: [
		.35,
		.78,
		1.13,
		1.48
	],
	dura: .2,
	entra: 2.05,
	fim: 3
};
const TF = {
	chega: 1.15,
	fecha: 1.95,
	fim: 3
};
const RISCOS = [
	[
		[43.6, 15.2],
		[52, 14.5],
		[66, 14.9],
		[76.6, 14.1]
	],
	[
		[48.6, 17.4],
		[46.9, 29],
		[44.6, 41.8]
	],
	[
		[61.4, 17.2],
		[61.9, 24],
		[61.5, 34.4]
	],
	[
		[71.8, 17],
		[73.7, 29.4],
		[75.9, 41.2]
	]
];
const ate = (p, u) => {
	const L = p.slice(1).map((q, i) => Math.hypot(q[0] - p[i][0], q[1] - p[i][1]));
	let r = u * L.reduce((a, b) => a + b, 0);
	const o = [p[0]];
	for (let i = 0; i < L.length && r > 0; i++) {
		const k = Math.min(1, r / L[i]);
		o.push([mix(p[i][0], p[i + 1][0], k), mix(p[i][1], p[i + 1][1], k)]);
		r -= L[i];
	}
	return o;
};
const traco = (p, e, t = 3) => p.length < 2 ? [] : [{
	p,
	e,
	c: p.length > 2,
	t
}];
const pes = (t) => RISCOS.flatMap((p, k) => {
	const u = cl((t - T0.riscos[k]) / T0.dura);
	return u <= 0 ? [] : [...traco(ate(p, suave(u)), k ? 1.5 : 2.1), ...baque(p[0][0], p[0][1] + 1, t - T0.riscos[k], .5, .5)];
});
const bancoRiscado = (t) => ({ g: [{
	i: pes(t),
	ferve: 0,
	treme: .35
}] });
const riscaBanco = (t) => T0.riscos.some((q) => t >= q && t < q + T0.dura);
const PANO = [
	[47.6, 13.8],
	[46.4, 11.9],
	[47.8, 10.2],
	[51.6, 9.2],
	[56.4, 7.4],
	[62, 7.9],
	[67.4, 7.2],
	[72.2, 9.2],
	[75.2, 12.2],
	[76.6, 16.6],
	[75.4, 21.2],
	[76.8, 25.6],
	[73.6, 24.6],
	[70.6, 26.2],
	[68.9, 21],
	[70, 17.4],
	[68.4, 14.4],
	[58, 14.2]
];
const pano = () => {
	const f = chapa(PANO, 2);
	return [
		{
			f: f(.3),
			k: 0
		},
		{
			f: f(0),
			k: .34,
			t: 4
		},
		{
			p: [...f(0), f(0)[0]],
			e: .85,
			t: 3
		},
		...[
			[
				[48.4, 11.9],
				[54, 11.6],
				[62, 10.4],
				[68.4, 11.2],
				[71.8, 14.4]
			],
			[
				[71.8, 14.4],
				[72.6, 18.4],
				[71.6, 24.4]
			],
			[
				[56.4, 7.8],
				[62.6, 9],
				[70.4, 9.8],
				[74, 14.6],
				[74.2, 23.4]
			]
		].map((p) => ({
			p,
			c: true,
			e: .5,
			t: 2
		}))
	];
};
const bancoComPano = () => ({ g: [{
	i: [...pes(99), ...pano()],
	ferve: 0,
	treme: .35
}] });
const contador = (o) => {
	const M = o.M;
	const d = o.dir ?? 1;
	const r = (k) => hash(k + o.seed * 31, 57) - .5;
	const P = (x, y) => [d * x * M, -y * M];
	const it = [];
	const ri = (a, b, e = .04, t = 1) => it.push({
		p: [P(a[0], a[1]), P(b[0], b[1])],
		e: e * M,
		t
	});
	[
		[
			1.08,
			1.35,
			.32
		],
		[
			.85,
			1.04,
			.27
		],
		[
			.61,
			.79,
			.23
		]
	].forEach(([y0, y1, w], g) => {
		for (let k = 0; k < 4; k++) {
			const x = -w / 2 + w / 3 * k;
			ri([x + .035, y1 + .02 * r(g * 9 + k)], [x - .01, y0 + .05 * Math.max(0, r(g * 9 + k + 40))]);
		}
		if (g < 2) ri([-w / 2 - .06, y0 + (y1 - y0) * .12], [w / 2 + .06, y1 - (y1 - y0) * .12]);
	});
	for (const s of [-1, 1]) {
		ri([s * .11, 1.4], [s * .2, 1.365]);
		ri([s * .112, .625], [s * .152, .578]);
	}
	const braco = (s, [a, b]) => {
		const e = [s * .2 + s * Math.sin(a) * .29, 1.33 - Math.cos(a) * .29];
		ri([s * .21, 1.33], e);
		const p = [e[0] + s * Math.sin(b) * .26, e[1] - Math.cos(b) * .26];
		ri([e[0] + s * Math.sin(b) * .025, e[1] - Math.cos(b) * .025], p);
		return [
			p[0],
			p[1],
			Math.atan2(s * Math.sin(b), Math.cos(b))
		];
	};
	const mE = braco(-1, o.bE ?? [.16, .1]);
	for (const [da, l] of [
		[-.55, .048],
		[.02, .058],
		[.6, .04]
	]) {
		const an = mE[2] + da;
		ri([mE[0] + Math.sin(an) * .02, mE[1] - Math.cos(an) * .02], [mE[0] + Math.sin(an) * (.02 + l), mE[1] - Math.cos(an) * (.02 + l)], .03);
	}
	const mD = braco(1, o.bD);
	const f = o.aperta ?? 0;
	const an0 = Math.PI - mD[2];
	if (o.dedos > 0) [
		[-1, .075],
		[-.5, .1],
		[-.1, .115],
		[.27, .108],
		[.62, .085]
	].slice(0, o.dedos).forEach(([a, l]) => {
		const g = an0 + a * mix(1, .75, f);
		const q = .046;
		const L = l * mix(1, .34, f);
		ri([mD[0] + Math.sin(g) * q, mD[1] + Math.cos(g) * q], [mD[0] + Math.sin(g) * (q + L), mD[1] + Math.cos(g) * (q + L)], .026, f > 0 && f < 1 ? 3 : 1);
	});
	else for (const [da, l] of [
		[-.55, .048],
		[.02, .058],
		[.6, .04]
	]) {
		const an = mD[2] + da;
		ri([mD[0] + Math.sin(an) * .02, mD[1] - Math.cos(an) * .02], [mD[0] + Math.sin(an) * (.02 + l), mD[1] - Math.cos(an) * (.02 + l)], .03);
	}
	for (const s of [-1, 1]) {
		const k = [s * .125, .29];
		ri([s * .075, .59], k);
		const an = [k[0] + s * .02, k[1] - .28];
		ri([k[0] + s * .004, k[1] - .025], an);
		ri([an[0] + s * .012, an[1] + .004], [an[0] + s * .085, an[1] - .012]);
		ri([an[0] + s * .1, an[1]], [an[0] + s * .135, an[1] + .014], .028);
	}
	const A = roda(d * .02 * M, -1.62 * M, .105 * M, 22, .115 * M);
	it.push({
		p: [...A, A[0]],
		e: .045 * M,
		t: 1
	});
	return it;
};
const luzM = (x, y) => cl(.62 - .42 * Math.hypot((x - 50) / 74, (y - 22) / 46));
const muro = (C) => {
	const x0 = C.x - 64 / C.z;
	const x1 = C.x + 64 / C.z;
	return [
		...pedra(Math.max(-60, x0), Math.min(180, x1), -30, 60, 9.2, 91, luzM),
		{
			f: [
				[x0, 60],
				[x1, 60],
				[x1, 100],
				[x0, 100]
			],
			k: 0
		},
		{
			f: [
				[x0, 60],
				[x1, 60],
				[x1, 100],
				[x0, 100]
			],
			k: .3,
			t: 4
		},
		{
			p: [[x0, 60], [x1, 60]],
			e: .5,
			t: 5
		}
	];
};
const MC = 30;
const VAO = [
	[49.8, 16.6],
	[71, 16.2],
	[75, 41.6],
	[45.6, 42]
];
const vao = (e) => e <= 0 ? [] : e > .35 ? [{
	f: VAO,
	k: 0
}] : [{
	f: VAO,
	k: e / .35,
	x: true
}];
const camara = (e) => ({
	z: .84 * Math.exp(suave(e) * Math.log(9)),
	x: mix(50, 55.4, suave(e * 1.6)),
	y: mix(24, 31.5, suave(e * 1.6))
});
const poeC = (C, i) => ({ ...poe(C, 14, 59.4, {
	i,
	ferve: 0,
	treme: .2
}) });
const muroAbre = (t) => {
	const e = cl((t - T0.entra) / (T0.fim - T0.entra));
	const C = camara(e);
	const k = T0.riscos.filter((q) => t >= q).length;
	const bate = T0.riscos.reduce((a, q) => a + Math.sin(Math.PI * cl((t - q) / .24)), 0);
	const cai = de(t, 1.75, 2.05);
	const c = contador({
		M: MC,
		seed: 3 + Math.floor(t * 4),
		bD: [mix(1.5 - .3 * bate, .2, cai), mix(1.8 - .55 * bate + .08 * k, .12, cai)],
		dedos: 0
	});
	return {
		g: [
			cam(C, {
				i: [...muro(C), ...vao(e)],
				ferve: 0
			}),
			cam(C, {
				i: pes(t),
				ferve: 0,
				treme: .35
			}),
			poeC(C, c)
		],
		escuro: de(t, 2.75, 3)
	};
};
const muroFecha = (t) => {
	const e = 1 - cl(t / TF.chega);
	const C = camara(e);
	const f = de(t, TF.fecha, TF.fecha + .16);
	const c = contador({
		M: MC,
		seed: 5 + Math.floor(t * 4),
		bD: [1.2, 2.3 + .05 * Math.sin(t * 2)],
		dedos: 5,
		aperta: f
	});
	return {
		g: [
			cam(C, {
				i: [...muro(C), ...vao(e)],
				ferve: 0
			}),
			cam(C, {
				i: [...pes(99), ...pano()],
				ferve: 0,
				treme: .35
			}),
			poeC(C, c)
		],
		escuro: 1 - de(t, 0, .35)
	};
};
// src/ui/conto/filme5.ts
const LISTA5 = [
	{
		nr: 1,
		d: 5.5,
		f: oPoJunta,
		ato: 0,
		sons: [
			[0, "c5g1"],
			[0, "c5ar"],
			[.25, "c5po"],
			[2.35, "c5respira"],
			[2.45, "c5treme"],
			[4.45, "c5calca"]
		]
	},
	{
		nr: 2,
		d: 5.5,
		f: segueAEscrita,
		ato: 0,
		sons: [
			[0, "c5g2"],
			[.95, "c5pe"],
			[1.75, "c5linha"],
			[3.57, "c5pe"]
		]
	},
	{
		nr: 3,
		d: 5.5,
		f: ninguem,
		ato: 0,
		sons: [
			[0, "c5g3"],
			[0, "c5rola"],
			[.42, "c5banco"],
			[1.02, "c5banco"],
			[1.58, "c5banco"],
			[1.95, "c5chega"],
			[3.7, "c5baixa"],
			[4.02, "c5toc"],
			[4.38, "c5toc"]
		]
	},
	{
		nr: 4,
		d: 6.5,
		f: vesteOManto,
		ato: 1,
		sons: [
			[0, "c5g4"],
			[0, "c5puxap"],
			[.62, "c5ergue"],
			[1.42, "c5veste"],
			[2.95, "c5apanha"],
			[3.92, "c5prende"],
			[4.72, "c5agarra"]
		]
	},
	{
		nr: 5,
		d: 4.5,
		f: aPalavraSobe,
		ato: 1,
		sons: [
			[0, "c5g5"],
			[.3, "c5sobe"],
			[3.15, "c5fio"],
			[3.72, "c5capuz"]
		]
	},
	{
		nr: 6,
		d: 7.5,
		f: aManta,
		ato: 1,
		leg: [
			0,
			.6,
			3.2
		],
		sons: [
			[0, "c5g6"],
			[0, "c5passam"],
			[3.55, "c5para"],
			[4.95, "c5aconchega"],
			[5.35, "c5segue"]
		]
	},
	{
		nr: 7,
		d: 5,
		f: aLuzVazia,
		ato: 1,
		leg: [
			1,
			2.2,
			3.9
		],
		sons: [
			[0, "c5g7"],
			[.2, "c5luz"],
			[1.1, "c5luz"],
			[2.2, "c5vazia"],
			[3.25, "c5fio"],
			[4, "c5bota"],
			[4.45, "c5bota2"]
		]
	},
	{
		nr: 8,
		d: 5,
		f: tocaLhe,
		ato: 2,
		sons: [
			[0, "c5g8"],
			[.42, "c5botas"],
			[2.95, "c5braco"],
			[3.6, "c5toque"],
			[3.95, "c5cala"]
		]
	},
	{
		nr: 9,
		d: 5.5,
		f: oMantoPassa,
		ato: 2,
		sons: [
			[0, "c5g9"],
			[.3, "c5vira"],
			[1.15, "c5braco"],
			[1.75, "c5passag"],
			[2.25, "c5escorre9"],
			[3.72, "c5assentap"],
			[4.4, "c5risca9"]
		]
	},
	{
		nr: 10,
		d: 5.5,
		f: livre,
		ato: 2,
		sons: [
			[0, "c5g10"],
			[.25, "c5mao"],
			[.62, "c5mao"],
			[.85, "c5ri"],
			[1.62, "c5pousa"],
			[1.95, "c5frio"],
			[2.35, "c5pontos"]
		]
	},
	{
		nr: 11,
		d: 6,
		f: sobraPano,
		ato: 3,
		leg: [
			2,
			.8,
			5.2
		],
		sons: [
			[0, "c5g11"],
			[.02, "c5tamancos"],
			[1.68, "c5pulo"],
			[2.08, "c5cai"],
			[2.42, "c5barra"],
			[2.66, "c5barra"],
			[2.7, "c5solta"],
			[3.05, "c5passag"],
			[3.21, "c5trouxa"],
			[3.22, "c5escorre11"],
			[3.7, "c5emcima"],
			[4.1, "c5arrasta"],
			[4.98, "c5sobeb"],
			[5.12, "c5risca11"]
		]
	},
	{
		nr: 12,
		d: 4.5,
		f: faltaPano,
		ato: 3,
		sons: [
			[0, "c5g12"],
			[0, "c5pesado"],
			[.55, "c5toque"],
			[.8, "c5cala"],
			[1.12, "c5passag"],
			[1.18, "c5escorre12"],
			[1.58, "c5assentap"],
			[1.86, "c5desce"],
			[2.1, "c5risca12"]
		]
	},
	{
		nr: 13,
		d: 6,
		f: aParedeInteira,
		ato: 4,
		sons: [[0, "c5g13"], [1.15, "c5recua"]]
	},
	{
		nr: 14,
		d: 7.5,
		f: aSombra,
		ato: 5,
		sons: [
			[0, "c5g14"],
			[0, "c5sombra"],
			[6.3, "c5fica"]
		]
	}
];
const PANOS = [
	[3, pano4],
	[5, pano6],
	[6, ESC2.pano],
	[8, pano9],
	[10, TROCA11.pano],
	[11, TROCA12.pano],
	[12, pano13],
	[13, pano14]
];
const adianta5 = (k, ms = 4) => {
	const fim = performance.now() + ms;
	for (const [n, p] of PANOS) if (n > k && !p.adianta(Math.max(0, fim - performance.now()))) return false;
	return true;
};
let soma = 0;
const FILME5 = {
	linhas: HISTORIA5,
	planos: LISTA5.map((p, k) => {
		const ini = soma;
		soma += p.d;
		return {
			...p,
			f: (t, passo) => {
				HORA.t = ini + t;
				const c = p.f(t, passo);
				adianta5(k);
				return c;
			}
		};
	}),
	dur: soma,
	fim: bancoComPano,
	abre: bancoRiscado,
	giz: riscaBanco
};
// ../../../../../tmp/claude-0/s/744101831698/scratchpad/fecho7/ent_f5.ts
const F5 = [
	{
		nr: 4,
		d: 6.5,
		f: vesteOManto
	},
	{
		nr: 9,
		d: 5.5,
		f: oMantoPassa
	},
	{
		nr: 14,
		d: 7.5,
		f: aSombra
	}
];
const EE = [
	1,
	2,
	3,
	4
].map((n) => escrevente(n, 2, n === 3 ? 4 : .3));
F5.push({
	nr: 90,
	d: 2,
	f: (t) => {
		const C = {
			x: 60,
			y: 27,
			z: .92
		};
		return { g: [poe(C, 0, 0, {
			i: [{
				f: [
					[-50, -60],
					[200, -60],
					[200, 90],
					[-50, 90]
				],
				k: .5,
				t: 4
			}],
			ferve: 0
		}), ...EE.flatMap((e, k) => {
			const y = k === 2 ? 42.6 : 55;
			const x = [
				12,
				42,
				78,
				104
			][k];
			return [...k === 2 ? [poe(C, x, y, { i: banco(0, 0, 12.4, 5.2) })] : [], poe(C, x, y, { i: e.desenha(t, [k === 1 ? 18 : 11, [
				-38,
				-40,
				-27,
				-38
			][k]]) })];
		})] };
	}
});
F5.push({
	nr: 91,
	d: 2,
	f: (t) => {
		const C = {
			x: 60,
			y: 27,
			z: .92
		};
		const P = {
			le: [-6, -3],
			ld: [6, 3],
			be: [-14, -6],
			bd: [14, 6]
		};
		return { g: [
			poe(C, 0, 0, {
				i: [{
					f: [
						[-50, -60],
						[200, -60],
						[200, 90],
						[-50, 90]
					],
					k: .5,
					t: 4
				}],
				ferve: 0
			}),
			...[
				1,
				2,
				3,
				4
			].flatMap((n, k) => {
				const q = OS_CINCO[n];
				const x = [
					8,
					36,
					62,
					90
				][k];
				const r = n % 2 ? {
					rosto: 0,
					yaw: 0
				} : DE_LADO;
				return [poe(C, x, 55, { i: despido(q, corpoDe(q, 0, 0, P, r)) }), poe(C, x + 14, 55, { i: pontinhos(corpoDe(q, 0, 0, P, { ...r }), q.h) })];
			}),
			poe(C, 50, 40, { i: [] }),
			poe(C, 112, 44, { i: braseiro(0, 0, 11, 7) })
		] };
	}
});
F5.push({
	nr: 1,
	d: 5.5,
	f: oPoJunta
}, {
	nr: 2,
	d: 5.5,
	f: segueAEscrita
}, {
	nr: 3,
	d: 5.5,
	f: ninguem
}, {
	nr: 5,
	d: 4.5,
	f: aPalavraSobe
});
F5.push({
	nr: 6,
	d: 7.5,
	f: aManta
}, {
	nr: 7,
	d: 5,
	f: aLuzVazia
}, {
	nr: 8,
	d: 5,
	f: tocaLhe
});
F5.push({
	nr: 10,
	d: 5.5,
	f: livre
}, {
	nr: 11,
	d: 6,
	f: sobraPano
}, {
	nr: 12,
	d: 4.5,
	f: faltaPano
}, {
	nr: 13,
	d: 6,
	f: aParedeInteira
});
F5.push({
	nr: 0,
	d: 3,
	f: muroAbre
}, {
	nr: 15,
	d: 3,
	f: muroFecha
});
export { CONTOS, F5, FILME5, parede5_exports as P5, PLANOS, camada, glifoPx, glyphsOf, makeTela, pintaVivo, tintaDe };
